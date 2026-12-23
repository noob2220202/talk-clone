import { create } from 'zustand'
import { useDevicePrefs } from '@/app/device/devicePrefs'
import { cancelIntro, playIntro, prepareIntro } from '@/app/device/intro'
import { downloadBlob } from '@/components/edit/pickFile'

/*
 * 웹에서 "카톡 화면(.app-frame)만" 녹화·캡처한다. docs/DEVICE.md 3절.
 *
 * 방법: 브라우저의 화면 공유(getDisplayMedia)로 "지금 이 탭"을 받은 뒤, 영상을 화면 틀 요소 하나로 좁힌다(= 공유 세션).
 *   1) Element Capture(RestrictionTarget, 크롬·엣지 132+): 그 요소와 자식만 찍는다. 위에 겹친 다른 것(틀 밖 도구 상자 등)은 안 찍힌다.
 *   2) Region Capture(CropTarget, 크롬·엣지 104+): 그 요소의 사각형으로 잘라 찍는다.
 *   둘 다 없으면(사파리·파이어폭스, 폰·태블릿 브라우저) 이 방법은 안 된다 → 기기의 녹화·스크린샷 + "녹화·캡처 파일 자르기"(cropVideo.ts).
 *
 * 공유 세션은 녹화와 캡처가 함께 쓴다.
 *  - 녹화: 세션의 영상을 MediaRecorder 로 mp4(되면) 또는 webm 저장. 녹화가 세션을 새로 열었으면 멈출 때 공유도 끝낸다.
 *  - 캡처: 세션 영상의 지금 장면 한 장을 PNG 로 저장. 공유는 열어 둔다 → 다음 캡처는 공유 창 없이 바로 찍힌다
 *    (끝낼 때는 도구 상자의 "공유 끝내기" 또는 브라우저의 "공유 중지").
 * 주의: 공유가 시작되면 브라우저가 창 위에 "이 탭을 공유 중" 줄을 띄워 화면 높이가 바뀐다 → 틀 크기가 자리 잡을 때까지 기다린 뒤 찍는다.
 */

export type RecordStatus = 'idle' | 'asking' | 'arming' | 'recording' | 'saving'

type RecorderState = {
  status: RecordStatus
  /** 녹화를 시작한 시각(performance.now). 경과 시간 표시용 */
  startedAt: number
  /** 공유 세션이 열려 있음(캡처가 바로 된다) */
  sharing: boolean
  /** 캡처하는 중(공유 창 고르기·장면 기다리기 포함) */
  capturing: boolean
  /** 마지막 실패 이유(알림으로 보인다) */
  error: string | null
  /** 공유가 Element Capture(틀과 그 자식만 찍힘)로 좁혀졌는지. 그러면 틀 밖(body)에 그린 가짜 커서는 영상에 안 찍힌다 */
  elementCapture: boolean
}

export const useRecorder = create<RecorderState>(() => ({ status: 'idle', startedAt: 0, sharing: false, capturing: false, error: null, elementCapture: false }))

type RestrictionTargetStatic = { fromElement(el: Element): Promise<unknown> }
type CaptureTrack = MediaStreamTrack & { restrictTo?: (t: unknown) => Promise<void>; cropTo?: (t: unknown) => Promise<void> }

function restrictionTarget(): RestrictionTargetStatic | undefined {
  return (window as unknown as { RestrictionTarget?: RestrictionTargetStatic }).RestrictionTarget
}
function cropTarget(): RestrictionTargetStatic | undefined {
  return (window as unknown as { CropTarget?: RestrictionTargetStatic }).CropTarget
}

/** 이 브라우저에서 "카톡 화면만" 녹화·캡처를 할 수 있는지(크롬·엣지 PC) */
export function canRecordFrame(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getDisplayMedia === 'function' && !!(restrictionTarget() || cropTarget())
}

/** 고를 수 있는 것 중 가장 좋은 형식. mp4(H.264)가 되면 그것(폰·카톡에서 바로 열린다), 아니면 webm */
function pickMimeType(): string {
  const candidates = [
    'video/mp4;codecs=avc1.640034',
    'video/mp4;codecs=avc1.4d0034',
    'video/mp4;codecs=avc1',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ]
  return candidates.find((t) => MediaRecorder.isTypeSupported(t)) ?? ''
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function stamp(date: Date): string {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
}

/** 녹화 파일 이름. 실제 시각(앱의 가상 시계가 아님)으로 짓는다 */
export function recordingFileName(mime: string, date = new Date()): string {
  return `talk-clone_${stamp(date)}.${mime.startsWith('video/mp4') ? 'mp4' : 'webm'}`
}

/** 캡처 파일 이름 */
export function captureFileName(date = new Date()): string {
  return `talk-clone_${stamp(date)}.png`
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** 화면 틀 크기가 ms 동안 그대로일 때까지 기다린다(공유 줄이 뜨며 창 높이가 바뀌는 것을 흘려보낸다). 길어야 maxMs */
async function waitFrameSettled(frame: Element, ms = 400, maxMs = 2000): Promise<void> {
  const start = performance.now()
  let last = frame.getBoundingClientRect()
  let stableSince = performance.now()
  while (performance.now() - start < maxMs) {
    await wait(50)
    const r = frame.getBoundingClientRect()
    if (r.width !== last.width || r.height !== last.height || r.left !== last.left || r.top !== last.top) {
      last = r
      stableSince = performance.now()
    } else if (performance.now() - stableSince >= ms) return
  }
}

/* ─────────────────────────── 공유 세션 ─────────────────────────── */

type Session = { stream: MediaStream; track: CaptureTrack; video: HTMLVideoElement }
let session: Session | null = null

function closeSession(s: Session): void {
  s.stream.getTracks().forEach((t) => t.stop())
  s.video.srcObject = null
  if (session === s) {
    session = null
    useRecorder.setState({ sharing: false })
  }
}

/** 공유를 끝낸다(도구 상자의 "공유 끝내기"). 녹화 중이면 녹화부터 멈춘다 */
export function endSharing(): void {
  if (current) stopRecording()
  else if (session) closeSession(session)
}

/**
 * 공유 세션을 연다(이미 열려 있으면 그것). 새로 열 때는 공유 창이 뜬다 — 반드시 누름 안에서 바로 불러야 한다
 * (이 함수는 await 전에 getDisplayMedia 를 부른다). 취소·실패면 null(실패 이유는 error 에).
 */
async function openSession(): Promise<{ session: Session; created: boolean } | null> {
  if (session && session.track.readyState === 'live') return { session, created: false }
  const frame = document.querySelector('.app-frame')
  if (!frame) return null
  if (!canRecordFrame()) {
    useRecorder.setState({ error: '이 브라우저에서는 카톡 화면만 찍을 수 없습니다. PC 의 크롬·엣지에서 열어 주세요.' })
    return null
  }

  let stream: MediaStream
  try {
    stream = await navigator.mediaDevices.getDisplayMedia({
      // cursor: 'never' — 마우스 커서를 영상에 넣지 말라는 요청(브라우저가 따르지 않을 수도 있어 화면 쪽에서도 숨긴다: RecordCursor)
      video: { displaySurface: 'browser', frameRate: { ideal: 60, max: 60 }, cursor: 'never' },
      audio: false,
      // 크롬 전용 선택지: 화면 공유 창에서 "지금 이 탭"을 맨 앞에 보이고, 다른 화면으로 바꾸기를 막는다
      preferCurrentTab: true,
      selfBrowserSurface: 'include',
      surfaceSwitching: 'exclude',
      monitorTypeSurfaces: 'exclude',
    } as DisplayMediaStreamOptions)
  } catch {
    return null // 사용자가 취소함
  }

  const [track] = stream.getVideoTracks() as CaptureTrack[]
  const stopAll = () => stream.getTracks().forEach((t) => t.stop())
  if (!track) {
    stopAll()
    useRecorder.setState({ error: '화면을 받지 못했습니다.' })
    return null
  }

  // 화면 틀 하나로 좁힌다: Element Capture → 안 되면 Region Capture. 둘 다 "지금 이 탭"을 고른 때만 된다
  let narrowed = false
  const RT = restrictionTarget()
  if (RT && track.restrictTo) {
    try {
      await track.restrictTo(await RT.fromElement(frame))
      narrowed = true
    } catch {
      narrowed = false
    }
  }
  const CT = cropTarget()
  const byElement = narrowed
  if (!narrowed && CT && track.cropTo) {
    try {
      await track.cropTo(await CT.fromElement(frame))
      narrowed = true
    } catch {
      narrowed = false
    }
  }
  if (!narrowed) {
    stopAll()
    useRecorder.setState({ error: '화면 공유 창에서 "이 탭"을 골라야 카톡 화면만 찍힙니다. 다시 눌러 주세요.' })
    return null
  }

  // 캡처용: 영상의 지금 장면을 캔버스로 옮기려면 video 요소가 필요하다(화면에는 붙이지 않는다)
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.srcObject = stream
  void video.play().catch(() => undefined)

  const s: Session = { stream, track, video }
  session = s
  useRecorder.setState({ sharing: true, elementCapture: byElement })
  // 브라우저의 "공유 중지": 녹화 중이면 저장하고 끝내고, 아니면 세션만 닫는다
  track.addEventListener('ended', () => {
    if (current?.session === s) stopRecording()
    else closeSession(s)
  })

  await waitFrameSettled(frame)
  if (track.readyState === 'ended') return null
  return { session: s, created: true }
}

/* ─────────────────────────── 녹화 ─────────────────────────── */

let current: { recorder: MediaRecorder; session: Session; ownsSession: boolean } | null = null

function fail(message: string): void {
  useRecorder.setState({ status: 'idle', error: message })
}

/**
 * 녹화를 시작한다. 반드시 누름(사용자 동작) 안에서 바로 불러야 한다(브라우저가 화면 공유 창을 막지 않게).
 * 공유가 이미 열려 있으면(캡처하던 중) 공유 창 없이 바로 찍는다.
 */
export async function startRecording(): Promise<void> {
  if (useRecorder.getState().status !== 'idle') return
  useRecorder.setState({ status: session ? 'arming' : 'asking', error: null })
  const opened = await openSession()
  if (!opened) {
    useRecorder.setState({ status: 'idle' })
    return
  }
  useRecorder.setState({ status: 'arming' })
  // 인트로: 홈 화면 첫 장면을 깔아 둔 뒤 녹화를 시작하고, 시작하자마자 영상을 튼다(intro.ts)
  const withIntro = useDevicePrefs.getState().intro
  if (withIntro) {
    await prepareIntro()
    await nextVideoFrame(opened.session.video, 300)
  }

  const mimeType = pickMimeType()
  let recorder: MediaRecorder
  try {
    recorder = new MediaRecorder(opened.session.stream, { mimeType: mimeType || undefined, videoBitsPerSecond: 12_000_000 })
  } catch {
    if (opened.created) closeSession(opened.session)
    if (withIntro) cancelIntro()
    fail('이 브라우저는 동영상 저장을 지원하지 않습니다.')
    return
  }
  const chunks: Blob[] = []
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data)
  }
  const c = { recorder, session: opened.session, ownsSession: opened.created }
  recorder.onstop = () => {
    current = null
    if (withIntro) cancelIntro()
    // 녹화가 연 공유는 녹화와 함께 끝낸다(캡처하려고 열어 둔 공유는 그대로 둔다)
    if (c.ownsSession || c.session.track.readyState === 'ended') closeSession(c.session)
    const type = recorder.mimeType || mimeType || 'video/webm'
    const blob = new Blob(chunks, { type })
    if (blob.size > 0) downloadBlob(blob, recordingFileName(type))
    useRecorder.setState({ status: 'idle', error: blob.size > 0 ? null : '녹화된 내용이 없습니다.' })
  }

  current = c
  recorder.start(1000)
  useRecorder.setState({ status: 'recording', startedAt: performance.now() })
  if (withIntro) playIntro()
}

/** 녹화를 멈추고 파일로 내려받는다 */
export function stopRecording(): void {
  const c = current
  if (!c) return
  if (c.recorder.state === 'recording') {
    useRecorder.setState({ status: 'saving' })
    c.recorder.stop()
  }
}

/* ─────────────────────────── 캡처 ─────────────────────────── */

/** 영상에서 다음 장면이 올 때까지(길어야 ms) 기다린다. 화면이 그대로면 새 장면이 오지 않으므로 시간이 다 되면 지금 장면을 쓴다 */
function nextVideoFrame(video: HTMLVideoElement, ms: number): Promise<void> {
  type V = HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number }
  const v = video as V
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms)
    v.requestVideoFrameCallback?.(() => {
      clearTimeout(timer)
      resolve()
    })
  })
}

/**
 * 카톡 화면만 PNG 로 저장한다. 누름 안에서 바로 불러야 한다(공유가 아직 없으면 공유 창이 뜬다).
 * delayMs: 찍기 전에 기다릴 시간 — 편집 메뉴에서 누르면 메뉴가 닫히는 움직임(~0.3초)이 끝난 뒤 찍으려고 준다.
 * 저장했으면 true.
 */
export async function captureFrame({ delayMs = 0 }: { delayMs?: number } = {}): Promise<boolean> {
  if (useRecorder.getState().capturing) return false
  useRecorder.setState({ capturing: true, error: null })
  try {
    const opened = await openSession()
    if (!opened) return false
    const { video } = opened.session
    if (delayMs > 0) await wait(delayMs)
    // 세션을 막 열었으면 첫 장면이, 아니면 지금 화면의 최신 장면이 video 에 오도록 잠깐 기다린다
    if (video.readyState < 2) await new Promise((r) => video.addEventListener('loadeddata', r, { once: true }))
    await nextVideoFrame(video, 250)
    const w = video.videoWidth
    const h = video.videoHeight
    if (!w || !h) {
      useRecorder.setState({ error: '화면을 받지 못했습니다. 다시 눌러 주세요.' })
      return false
    }
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return false
    ctx.drawImage(video, 0, 0, w, h)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) {
      useRecorder.setState({ error: '캡처를 저장하지 못했습니다.' })
      return false
    }
    downloadBlob(blob, captureFileName())
    return true
  } finally {
    useRecorder.setState({ capturing: false })
  }
}

export function clearRecorderError(): void {
  useRecorder.setState({ error: null })
}
