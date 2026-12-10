// 공용 유틸. 모든 좌표는 "기준 프레임(720x1600)" 픽셀 좌표다. 이 1픽셀을 1u 라고 부른다.
// 앱은 1u = 화면 폭 ÷ 720 으로 그리므로, 720x1600(배율 1) 캡처에서는 1u = 1픽셀이다.
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'config.json'), 'utf8'))
export const W = config.viewport.width * config.viewport.dpr
export const H = config.viewport.height * config.viewport.dpr

/** 상대 경로는 항상 저장소 루트(카톡/) 기준으로 해석한다. */
export function abs(p) {
  return path.isAbsolute(p) ? p : path.resolve(ROOT, p)
}

export function ensureDir(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
}

/** 영상 프레임(480x1066)은 기준 프레임 크기(720x1600)로 맞춘 sharp 인스턴스를 돌려준다. */
export async function openNormalized(file) {
  const f = abs(file)
  if (!fs.existsSync(f)) throw new Error(`파일이 없습니다: ${f}`)
  const meta = await sharp(f).metadata()
  let img = sharp(f).removeAlpha().toColourspace('srgb')
  const isVideoFrame = meta.width === 480 && (meta.height === 1066 || meta.height === 1067)
  if (isVideoFrame) img = img.resize(W, H, { fit: 'fill', kernel: 'lanczos3' })
  return { img, width: isVideoFrame ? W : meta.width, height: isVideoFrame ? H : meta.height }
}

/** 이미지를 RGB raw 버퍼로 읽는다. */
export async function loadRaw(file) {
  const { img } = await openNormalized(file)
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true })
  if (info.channels !== 3) throw new Error(`RGB 3채널이 아닙니다: ${file} (${info.channels})`)
  return { data, width: info.width, height: info.height }
}

export function parseRect(s) {
  const p = String(s).split(',').map(Number)
  if (p.length !== 4 || p.some(Number.isNaN)) throw new Error(`rect는 x,y,w,h 형식이어야 합니다: ${s}`)
  return { x: p[0], y: p[1], w: p[2], h: p[3] }
}

export function clampRect(r, width, height) {
  const x = Math.max(0, Math.min(width - 1, Math.round(r.x)))
  const y = Math.max(0, Math.min(height - 1, Math.round(r.y)))
  const w = Math.max(1, Math.min(width - x, Math.round(r.w)))
  const h = Math.max(1, Math.min(height - y, Math.round(r.h)))
  return { x, y, w, h }
}

export const toHex = (r, g, b) =>
  '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')

export function parseHex(s) {
  const m = /^#?([0-9a-f]{6})$/i.exec(s)
  if (!m) throw new Error(`색은 #rrggbb 형식이어야 합니다: ${s}`)
  const n = parseInt(m[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b

export async function writeRaw(buf, width, height, out) {
  const file = abs(out)
  ensureDir(file)
  await sharp(buf, { raw: { width, height, channels: 3 } }).png().toFile(file)
  return file
}

/**
 * 영상에서 t초 지점의 프레임 한 장을 뽑는다. 기본은 720x1600으로 확대.
 * 알아 둘 것(2026-12-10, 검증 작업자들이 합성 선으로 확인): 이렇게 키운 프레임은 원본 화소의 가운데보다
 * 약 0.5u 오른쪽·아래로 밀려 있고, 세로 배율은 1600/1066 = 1.50094 다. 지금까지의 모든 영상 기준 측정과
 * 겹침 검사가 이 키운 프레임을 기준으로 맞춰져 있으므로 도구는 바꾸지 않았다(바꾸면 맞춘 값이 모두 0.5u 어긋난다).
 * 원본 화소(raw)로 잰 값을 쓸 때는 +0.5u 를 더하고, 위치는 늘 이 키운 프레임에서 잰다.
 */
export function extractFrame(video, t, out, { raw = false } = {}) {
  const src = abs(config.videos[String(video)] ?? video)
  const file = abs(out)
  ensureDir(file)
  const args = ['-loglevel', 'error', '-y', '-ss', String(t), '-i', src, '-frames:v', '1']
  if (!raw) args.push('-vf', `scale=${W}:${H}:flags=lanczos`)
  args.push(file)
  execFileSync(config.ffmpeg, args, { stdio: ['ignore', 'inherit', 'inherit'] })
  return file
}

/** "video1@12.5" 같은 기준 지정을 실제 이미지 파일 경로로 바꾼다(필요하면 프레임을 뽑는다). */
export function resolveRef(ref) {
  const m = /^video([12])@(\d+(?:\.\d+)?)$/.exec(ref)
  if (!m) return abs(ref)
  const out = abs(`compare/_frames/video${m[1]}-${m[2].replace('.', '_')}.png`)
  if (!fs.existsSync(out)) {
    // 여러 작업이 같은 프레임을 동시에 뽑아도 반쯤 쓰인 파일을 읽지 않도록, 임시 이름으로 뽑은 뒤 이름을 바꾼다.
    const tmp = abs(`compare/_frames/_tmp-${process.pid}-video${m[1]}-${m[2].replace('.', '_')}.png`)
    extractFrame(m[1], Number(m[2]), tmp)
    try {
      fs.renameSync(tmp, out)
    } catch {
      fs.rmSync(tmp, { force: true })
    }
  }
  return out
}

/** 아주 단순한 인자 파서: 위치 인자와 --flag value 쌍을 순서대로 돌려준다. */
export function parseArgs(argv, booleanFlags = []) {
  const positional = []
  const flags = []
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a.startsWith('--')) {
      const name = a.slice(2)
      if (booleanFlags.includes(name)) flags.push([name, true])
      else flags.push([name, argv[++i]])
    } else positional.push(a)
  }
  const get = (name, fallback) => {
    const hit = flags.filter(([n]) => n === name).pop()
    return hit ? hit[1] : fallback
  }
  const all = (name) => flags.filter(([n]) => n === name).map(([, v]) => v)
  return { positional, flags, get, all }
}
