import { create } from 'zustand'
import { downloadBlob } from '@/components/edit/pickFile'

/*
 * 웹에서 "카톡 화면(.app-frame)만" 동영상으로 녹화한다. docs/DEVICE.md 3절.
 *
 * 방법: 브라우저의 화면 공유(getDisplayMedia)로 "지금 이 탭"을 받은 뒤, 영상을 화면 틀 요소 하나로 좁힌다.
 *   1) Element Capture(RestrictionTarget, 크롬·엣지 132+): 그 요소와 자식만 찍는다. 위에 겹친 다른 것(틀 밖 도구 상자 등)은 안 찍힌다.
 *   2) Region Capture(CropTarget, 크롬·엣지 104+): 그 요소의 사각형으로 잘라 찍는다.
 *   둘 다 없으면(사파리·파이어폭스, 폰·태블릿 브라우저) 이 방법으로는 녹화할 수 없다 → 기기의 화면 녹화 + "녹화 파일 자르기"(cropVideo.ts).
 * 저장: MediaRecorder 로 mp4(되면) 또는 webm. 멈추면 파일로 내려받는다.
 *
 * 주의: 녹화가 시작되면 브라우저가 창 위에 "이 탭을 공유 중" 줄을 띄워 화면 높이가 바뀐다 → 틀 크기가 자리 잡을 때까지 잠깐 기다린 뒤 찍기 시작한다.
 */

export type RecordStatus = 'idle' | 'asking' | 'arming' | 'recording' | 'saving'

type RecorderState = {
  status: RecordStatus
  /** 녹화를 시작한 시각(performance.now). 경과 시간 표시용 */
  startedAt: number
  /** 마지막 실패 이유(알림으로 보인다) */
  error: string | null
}

export const useRecorder = create<RecorderState>(() => ({ status: 'idle', startedAt: 0, error: null }))

type RestrictionTargetStatic = { fromElement(el: Element): Promise<unknown> }
type CaptureTrack = MediaStreamTrack & { restrictTo?: (t: unknown) => Promise<void>; cropTo?: (t: unknown) => Promise<void> }

function restrictionTarget(): RestrictionTargetStatic | undefined {
  return (window as unknown as { RestrictionTarget?: RestrictionTargetStatic }).RestrictionTarget
}
function cropTarget(): RestrictionTargetStatic | undefined {
  return (window as unknown as { CropTarget?: RestrictionTargetStatic }).CropTarget
}

/** 이 브라우저에서 "카톡 화면만" 녹화를 할 수 있는지(크롬·엣지 PC) */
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

/** 내려받을 파일 이름. 실제 시각(앱의 가상 시계가 아님)으로 짓는다 */
export function recordingFileName(mime: string, date = new Date()): string {
  const ext = mime.startsWith('video/mp4') ? 'mp4' : 'webm'
  const stamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  return `talk-clone_${stamp}.${ext}`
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

let current: { recorder: MediaRecorder; stream: MediaStream } | null = null

function fail(message: string): void {
  useRecorder.setState({ status: 'idle', error: message })
}

/**
 * 녹화를 시작한다. 반드시 누름(사용자 동작) 안에서 바로 불러야 한다(브라우저가 화면 공유 창을 막지 않게).
 * 화면 공유 창에서 "이 탭"을 고르면 바로 찍기 시작한다.
 */
export async function startRecording(): Promise<void> {
  if (useRecorder.getState().status !== 'idle') return
  const frame = document.querySelector('.app-frame')
  if (!frame) return
  if (!canRecordFrame()) {
    fail('이 브라우저에서는 카톡 화면만 녹화할 수 없습니다. PC 의 크롬·엣지에서 열어 주세요.')
    return
  }
  useRecorder.setState({ status: 'asking', error: null })

  let stream: MediaStream
  try {
    stream = await navigator.mediaDevices.getDisplayMedia({
      video: { displaySurface: 'browser', frameRate: { ideal: 60, max: 60 } },
      audio: false,
      // 크롬 전용 선택지: 화면 공유 창에서 "지금 이 탭"을 맨 앞에 보이고, 다른 화면으로 바꾸기를 막는다
      preferCurrentTab: true,
      selfBrowserSurface: 'include',
      surfaceSwitching: 'exclude',
      monitorTypeSurfaces: 'exclude',
    } as DisplayMediaStreamOptions)
  } catch {
    // 사용자가 취소함
    useRecorder.setState({ status: 'idle' })
    return
  }

  const [track] = stream.getVideoTracks() as CaptureTrack[]
  const stopAll = () => stream.getTracks().forEach((t) => t.stop())
  if (!track) {
    stopAll()
    fail('화면을 받지 못했습니다.')
    return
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
    fail('화면 공유 창에서 "이 탭"을 골라야 카톡 화면만 녹화됩니다. 다시 눌러 주세요.')
    return
  }

  useRecorder.setState({ status: 'arming' })
  await waitFrameSettled(frame)
  if (track.readyState === 'ended') {
    fail('화면 공유가 끝났습니다.')
    return
  }

  const mimeType = pickMimeType()
  let recorder: MediaRecorder
  try {
    recorder = new MediaRecorder(stream, { mimeType: mimeType || undefined, videoBitsPerSecond: 12_000_000 })
  } catch {
    stopAll()
    fail('이 브라우저는 동영상 저장을 지원하지 않습니다.')
    return
  }
  const chunks: Blob[] = []
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data)
  }
  recorder.onstop = () => {
    stopAll()
    current = null
    const type = recorder.mimeType || mimeType || 'video/webm'
    const blob = new Blob(chunks, { type })
    if (blob.size > 0) downloadBlob(blob, recordingFileName(type))
    useRecorder.setState({ status: 'idle', error: blob.size > 0 ? null : '녹화된 내용이 없습니다.' })
  }
  // 브라우저의 "공유 중지"를 눌러도 저장하고 끝낸다
  track.addEventListener('ended', () => stopRecording())

  current = { recorder, stream }
  recorder.start(1000)
  useRecorder.setState({ status: 'recording', startedAt: performance.now() })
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

export function clearRecorderError(): void {
  useRecorder.setState({ error: null })
}
