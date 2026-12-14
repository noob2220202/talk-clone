/*
 * "녹화 파일 자르기": 폰·태블릿의 화면 녹화(기기 기능)로 찍은 영상에서 카톡 화면 부분만 남긴다. docs/DEVICE.md 3절.
 *
 * 왜: 폰·태블릿 브라우저는 페이지의 한 부분만 녹화하는 기능(recorder.ts)이 없다. 대신
 *   1) 편집 메뉴의 "녹화용 전체 화면"으로 브라우저 주소창·기기 상태바를 숨기면 화면에는 카톡 틀과 검은 띠만 남는다(index.css :fullscreen).
 *   2) 기기의 화면 녹화로 찍는다.
 *   3) 그 영상을 여기서 고르면 검은 띠를 찾아 잘라 내고 새 영상으로 내려받는다.
 *
 * 자를 자리 찾기: 영상 여러 곳(8장)을 작게 그려, 모든 장에서 거의 검정인 바깥 줄·칸을 띠로 본다(ffmpeg cropdetect 와 같은 생각).
 * 찾은 사각형이 기기 비율과 맞지 않으면(전체 화면이 아니었거나 화면 전체가 어두운 장면뿐) 기기 비율로 가운데를 자른다.
 * 사진(스크린샷)도 같은 방법으로 자른다(cropImage).
 * 다시 찍기: 영상을 실제 속도로 틀면서 잘린 부분을 캔버스에 그리고, 캔버스를 MediaRecorder 로 녹화한다(영상 길이만큼 걸린다).
 * 소리는 넣지 않는다.
 */

export type CropRect = { x: number; y: number; w: number; h: number }

/** 이 밝기(0~255) 아래면 "검정 띠"로 본다. 영상 압축의 번짐을 생각해 넉넉히 */
const BLACK = 22
/**
 * 찾기용으로 줄여 그릴 폭(px). 경계가 이 배율만큼 거칠어지므로 넉넉히 둔다(1080 폭 영상이면 1.5px 오차).
 * 영상은 8장을 들고 있어야 해서 720, 사진(스크린샷)은 한 장이라 원본 그대로(최대 3000).
 */
const PROBE_W_VIDEO = 720
const PROBE_W_IMAGE = 3000

function even(n: number): number {
  return Math.max(2, Math.round(n / 2) * 2)
}

/** 영상 비율 안에 기기 비율을 가운데로 꽉 차게 넣은 사각형(전체 화면에서 틀이 놓이는 자리와 같다) */
export function containRect(videoW: number, videoH: number, aspect: number): CropRect {
  if (videoW / videoH > aspect) {
    const w = videoH * aspect
    return { x: (videoW - w) / 2, y: 0, w, h: videoH }
  }
  const h = videoW / aspect
  return { x: 0, y: (videoH - h) / 2, w: videoW, h }
}

/**
 * 줄인 그림들(같은 크기, RGBA)에서 바깥의 검정 띠를 뺀 안쪽 사각형. 찾지 못하면 null.
 * 줄·칸 하나가 "모든 장에서" 거의 검정이어야 띠다(어두운 장면 하나로 띠를 잘못 넓히지 않게).
 */
export function detectContent(frames: Uint8ClampedArray[], w: number, h: number): CropRect | null {
  const bright = (f: Uint8ClampedArray, x: number, y: number) => {
    const i = (y * w + x) * 4
    return Math.max(f[i], f[i + 1], f[i + 2])
  }
  const colDark = (x: number) => frames.every((f) => {
    for (let y = 0; y < h; y++) if (bright(f, x, y) > BLACK) return false
    return true
  })
  const rowDark = (y: number) => frames.every((f) => {
    for (let x = 0; x < w; x++) if (bright(f, x, y) > BLACK) return false
    return true
  })
  let left = 0
  while (left < w && colDark(left)) left++
  let right = w - 1
  while (right > left && colDark(right)) right--
  let top = 0
  while (top < h && rowDark(top)) top++
  let bottom = h - 1
  while (bottom > top && rowDark(bottom)) bottom--
  if (left >= right || top >= bottom) return null
  return { x: left, y: top, w: right - left + 1, h: bottom - top + 1 }
}

/**
 * 자를 사각형(영상 픽셀). 찾은 띠 안쪽이 기기 비율과 4% 안으로 맞으면 그것을 그대로 쓰고(찍힌 카톡 화면 전체),
 * 아니면(전체 화면이 아니었거나 가장자리까지 어두운 장면뿐) 영상 가운데에 기기 비율로 꽉 찬 사각형.
 */
export function chooseCrop(videoW: number, videoH: number, aspect: number, found: CropRect | null): CropRect {
  let r = found && Math.abs(found.w / found.h / aspect - 1) < 0.04 ? found : containRect(videoW, videoH, aspect)
  // 1% 안으로 맞으면 찾기 배율 때문에 생긴 1~2px 어긋남으로 보고, 가운데를 지킨 채 짧은 쪽을 기기 비율에 딱 맞춘다
  if (r === found && Math.abs(found.w / found.h / aspect - 1) < 0.01) {
    if (found.w / found.h < aspect) {
      const w = Math.min(videoW, found.h * aspect)
      r = { x: found.x + (found.w - w) / 2, y: found.y, w, h: found.h }
    } else {
      const h = Math.min(videoH, found.w / aspect)
      r = { x: found.x, y: found.y + (found.h - h) / 2, w: found.w, h }
    }
  }
  const x = Math.max(0, Math.round(r.x))
  const y = Math.max(0, Math.round(r.y))
  return { x, y, w: Math.min(even(r.w), videoW - x - ((videoW - x) % 2)), h: Math.min(even(r.h), videoH - y - ((videoH - y) % 2)) }
}

function once(target: EventTarget, type: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const ok = () => {
      cleanup()
      resolve()
    }
    const bad = () => {
      cleanup()
      reject(new Error('영상을 열 수 없습니다'))
    }
    const cleanup = () => {
      target.removeEventListener(type, ok)
      target.removeEventListener('error', bad)
    }
    target.addEventListener(type, ok)
    target.addEventListener('error', bad)
  })
}

export type CropJob = {
  /** 잘린 모습이 그려지는 캔버스(진행 중 미리 보기로 화면에 붙인다) */
  canvas: HTMLCanvasElement
  /** 0~1 */
  progress: () => number
  /** 끝나면 새 영상 */
  done: Promise<Blob>
  cancel: () => void
  rect: CropRect
}

/** 출력 크기: 긴 쪽이 1920 을 넘지 않게(폰의 하드웨어 인코더가 받아 주는 크기) 줄인다 */
function outputSize(rect: CropRect): { w: number; h: number } {
  const scale = Math.min(1, 1920 / Math.max(rect.w, rect.h))
  return { w: even(rect.w * scale), h: even(rect.h * scale) }
}

function pickMime(): string {
  const list = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
  return list.find((t) => MediaRecorder.isTypeSupported(t)) ?? ''
}

/**
 * 영상 파일에서 기기 비율(aspect = 폭/높이)의 카톡 화면을 잘라 낸다. 반드시 누름 안에서 불러야 한다(영상 재생 허락).
 */
export async function startCrop(file: Blob, aspect: number): Promise<CropJob> {
  const url = URL.createObjectURL(file)
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.src = url
  await once(video, 'loadedmetadata')
  const vw = video.videoWidth
  const vh = video.videoHeight
  const duration = Number.isFinite(video.duration) ? video.duration : 0
  if (!vw || !vh) throw new Error('영상 크기를 알 수 없습니다')

  // 1) 자를 자리 찾기: 8곳을 줄여 그린다
  const pw = Math.min(vw, PROBE_W_VIDEO)
  const ph = Math.max(1, Math.round((vh / vw) * pw))
  const probe = document.createElement('canvas')
  probe.width = pw
  probe.height = ph
  const pctx = probe.getContext('2d', { willReadFrequently: true })
  const frames: Uint8ClampedArray[] = []
  if (pctx && duration > 0) {
    for (let i = 0; i < 8; i++) {
      video.currentTime = Math.min(duration - 0.05, (duration * (i + 0.5)) / 8)
      await once(video, 'seeked')
      pctx.drawImage(video, 0, 0, pw, ph)
      frames.push(pctx.getImageData(0, 0, pw, ph).data)
    }
  }
  const found = frames.length ? detectContent(frames, pw, ph) : null
  const scaled = found ? { x: (found.x * vw) / pw, y: (found.y * vh) / ph, w: (found.w * vw) / pw, h: (found.h * vh) / ph } : null
  const rect = chooseCrop(vw, vh, aspect, scaled)

  // 2) 처음부터 실제 속도로 틀며 잘린 부분을 그린다
  const out = outputSize(rect)
  const canvas = document.createElement('canvas')
  canvas.width = out.w
  canvas.height = out.h
  // 진행 화면(DevicePanel 의 CropOverlay)에 그대로 붙여 미리 보기로 쓴다
  canvas.style.cssText = 'display:block;max-width:100%;max-height:100%;margin:auto;background:#000'
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('캔버스를 만들 수 없습니다')
  const draw = () => ctx.drawImage(video, rect.x, rect.y, rect.w, rect.h, 0, 0, out.w, out.h)

  video.currentTime = 0
  await once(video, 'seeked')
  draw()

  const stream = canvas.captureStream(60)
  const mimeType = pickMime()
  const recorder = new MediaRecorder(stream, { mimeType: mimeType || undefined, videoBitsPerSecond: 12_000_000 })
  const chunks: Blob[] = []
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data)
  }

  let cancelled = false
  let frameHandle = 0
  type VideoWithRvfc = HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number; cancelVideoFrameCallback?: (h: number) => void }
  const v = video as VideoWithRvfc
  const loop = () => {
    draw()
    if (cancelled || video.ended) return
    frameHandle = v.requestVideoFrameCallback ? v.requestVideoFrameCallback(loop) : requestAnimationFrame(loop)
  }

  const done = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop())
      URL.revokeObjectURL(url)
      if (cancelled) reject(new Error('취소했습니다'))
      else resolve(new Blob(chunks, { type: recorder.mimeType || mimeType || 'video/webm' }))
    }
    video.onended = () => {
      draw()
      // 마지막 장이 녹화에 들어가도록 잠깐 뒤에 멈춘다
      setTimeout(() => recorder.state !== 'inactive' && recorder.stop(), 150)
    }
    video.onerror = () => {
      if (recorder.state !== 'inactive') recorder.stop()
      reject(new Error('영상을 읽다가 멈췄습니다'))
    }
  })

  recorder.start(1000)
  await video.play()
  loop()

  return {
    canvas,
    rect,
    progress: () => (duration > 0 ? Math.min(1, video.currentTime / duration) : 0),
    done,
    cancel: () => {
      cancelled = true
      if (v.cancelVideoFrameCallback) v.cancelVideoFrameCallback(frameHandle)
      else cancelAnimationFrame(frameHandle)
      video.pause()
      if (recorder.state !== 'inactive') recorder.stop()
    },
  }
}

/**
 * 스크린샷 한 장에서 카톡 화면만 PNG 로 잘라 낸다(폰·태블릿의 기기 스크린샷을 "녹화용 전체 화면"에서 찍은 것).
 * 자를 자리는 영상과 같은 방법(검은 띠 찾기 → 비율이 맞지 않으면 가운데를 기기 비율로). 크기는 원본 그대로(줄이지 않는다).
 */
export async function cropImage(file: Blob, aspect: number): Promise<Blob> {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('사진을 열 수 없습니다')
  }
  try {
    const iw = bitmap.width
    const ih = bitmap.height
    const pw = Math.min(iw, PROBE_W_IMAGE)
    const ph = Math.max(1, Math.round((ih / iw) * pw))
    const probe = document.createElement('canvas')
    probe.width = pw
    probe.height = ph
    const pctx = probe.getContext('2d', { willReadFrequently: true })
    if (!pctx) throw new Error('캔버스를 만들 수 없습니다')
    pctx.drawImage(bitmap, 0, 0, pw, ph)
    const found = detectContent([pctx.getImageData(0, 0, pw, ph).data], pw, ph)
    const scaled = found ? { x: (found.x * iw) / pw, y: (found.y * ih) / ph, w: (found.w * iw) / pw, h: (found.h * ih) / ph } : null
    const rect = chooseCrop(iw, ih, aspect, scaled)
    const canvas = document.createElement('canvas')
    canvas.width = rect.w
    canvas.height = rect.h
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('캔버스를 만들 수 없습니다')
    ctx.drawImage(bitmap, rect.x, rect.y, rect.w, rect.h, 0, 0, rect.w, rect.h)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('사진을 저장하지 못했습니다')
    return blob
  } finally {
    bitmap.close()
  }
}

/** 녹화용 전체 화면 켜기·끄기. 누름 안에서 불러야 한다 */
export function canFullscreen(): boolean {
  return typeof document !== 'undefined' && !!document.documentElement.requestFullscreen
}

export async function toggleFullscreen(): Promise<void> {
  if (document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
}
