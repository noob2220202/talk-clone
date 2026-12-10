#!/usr/bin/env node
// 기준 이미지와 캡처를 겹쳐 비교한다.
//
// 사용법:
//   node tools/compare.mjs <기준> <캡처> <출력접두사> [--mask x,y,w,h]... [--tol 28]
//   기준에는 파일 경로나 "video1@12.5"(영상 1의 12.5초 프레임)를 쓸 수 있다.
//
// 출력:
//   <접두사>.anaglyph.png  기준=빨강 채널, 캡처=청록 채널. 위치가 어긋나면 빨강/청록 테두리가 보인다.
//   <접두사>.diff.png      허용오차를 넘는 픽셀을 빨갛게 표시.
//   <접두사>.side.png      기준 | 캡처 | 아나글리프 (50% 축소).
import sharp from 'sharp'
import { abs, ensureDir, loadRaw, lum, parseArgs, parseRect, resolveRef, writeRaw } from './lib.mjs'

export async function compareImages({ ref, shot, out, masks = [], tol = 28 }) {
  const a = await loadRaw(resolveRef(ref))
  const b = await loadRaw(shot)
  if (a.width !== b.width || a.height !== b.height) {
    throw new Error(`크기가 다릅니다: 기준 ${a.width}x${a.height}, 캡처 ${b.width}x${b.height}`)
  }
  const { width: w, height: h } = a
  const n = w * h
  const masked = new Uint8Array(n)
  for (const m of masks) {
    const [mx, my, mw, mh] = Array.isArray(m) ? m : m.rect
    for (let y = Math.max(0, my); y < Math.min(h, my + mh); y++) {
      for (let x = Math.max(0, mx); x < Math.min(w, mx + mw); x++) masked[y * w + x] = 1
    }
  }
  const ana = Buffer.alloc(n * 3)
  const diff = Buffer.alloc(n * 3)
  const bandH = 100
  const bands = Array.from({ length: Math.ceil(h / bandH) }, () => ({ bad: 0, total: 0 }))
  let bad = 0
  let total = 0
  for (let i = 0; i < n; i++) {
    const o = i * 3
    const ar = a.data[o], ag = a.data[o + 1], ab = a.data[o + 2]
    const br = b.data[o], bg = b.data[o + 1], bb = b.data[o + 2]
    const la = lum(ar, ag, ab)
    const lb = lum(br, bg, bb)
    const faint = 255 - (255 - lb) * 0.3
    if (masked[i]) {
      ana[o] = la * 0.7
      ana[o + 1] = lb * 0.7
      ana[o + 2] = Math.min(255, lb * 0.7 + 70)
      diff[o] = faint * 0.8
      diff[o + 1] = faint * 0.8
      diff[o + 2] = Math.min(255, faint * 0.8 + 50)
      continue
    }
    ana[o] = la
    ana[o + 1] = lb
    ana[o + 2] = lb
    const d = Math.max(Math.abs(ar - br), Math.abs(ag - bg), Math.abs(ab - bb))
    const band = bands[Math.floor(Math.floor(i / w) / bandH)]
    band.total++
    total++
    if (d > tol) {
      diff[o] = 255
      diff[o + 1] = 40
      diff[o + 2] = 40
      band.bad++
      bad++
    } else {
      diff[o] = faint
      diff[o + 1] = faint
      diff[o + 2] = faint
    }
  }
  const anaFile = await writeRaw(ana, w, h, `${out}.anaglyph.png`)
  const diffFile = await writeRaw(diff, w, h, `${out}.diff.png`)

  // 기준 | 캡처 | 아나글리프 를 50%로 나란히
  const half = { width: Math.round(w / 2), height: Math.round(h / 2) }
  const gap = 6
  const panel = async (buf) => sharp(buf, { raw: { width: w, height: h, channels: 3 } }).resize(half.width, half.height).png().toBuffer()
  const panels = [await panel(a.data), await panel(b.data), await panel(ana)]
  const sideFile = abs(`${out}.side.png`)
  ensureDir(sideFile)
  await sharp({ create: { width: half.width * 3 + gap * 2, height: half.height, channels: 3, background: '#ff00ff' } })
    .composite(panels.map((input, i) => ({ input, left: i * (half.width + gap), top: 0 })))
    .png()
    .toFile(sideFile)

  return {
    mismatch: total ? bad / total : 0,
    bands: bands.map((bd, i) => ({ y0: i * bandH, y1: Math.min(h, (i + 1) * bandH), mismatch: bd.total ? bd.bad / bd.total : 0, maskedOut: bd.total === 0 })),
    files: { anaglyph: anaFile, diff: diffFile, side: sideFile },
  }
}

export function formatResult(res) {
  const lines = [`불일치 ${(res.mismatch * 100).toFixed(2)}% (마스크 제외)`]
  const hot = res.bands.filter((b) => b.mismatch > 0.005)
  if (hot.length) {
    lines.push('구간별(y 100px 단위, 0.5% 초과만): ' + hot.map((b) => `${b.y0}-${b.y1}: ${(b.mismatch * 100).toFixed(1)}%`).join(' | '))
  }
  lines.push(`출력: ${res.files.side}`)
  lines.push(`      ${res.files.anaglyph}`)
  lines.push(`      ${res.files.diff}`)
  return lines.join('\n')
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())
if (isMain) {
  const { positional, get, all } = parseArgs(process.argv.slice(2))
  const [ref, shot, out] = positional
  if (!ref || !shot || !out) {
    console.error('사용법: node tools/compare.mjs <기준> <캡처> <출력접두사> [--mask x,y,w,h]... [--tol 28]')
    process.exit(2)
  }
  const masks = all('mask').map((s) => { const r = parseRect(s); return [r.x, r.y, r.w, r.h] })
  const res = await compareImages({ ref, shot, out, masks, tol: Number(get('tol', 28)) })
  console.log(formatResult(res))
}
