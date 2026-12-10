#!/usr/bin/env node
// 이미지의 일부를 확대해서 본다. 눈금에는 원본(기준 프레임) 좌표가 적힌다.
//
// 사용법:
//   node tools/crop.mjs <이미지|video1@12.5> <x,y,w,h> <out.png> [--scale 4] [--grid 10] [--no-ruler]
//   영상 프레임(480x1066)은 자동으로 720x1600 좌표계로 맞춰진다.
import sharp from 'sharp'
import { abs, clampRect, ensureDir, openNormalized, parseArgs, parseRect, resolveRef } from './lib.mjs'

const { positional, get } = parseArgs(process.argv.slice(2), ['no-ruler'])
const [src, rectStr, out] = positional
if (!src || !rectStr || !out) {
  console.error('사용법: node tools/crop.mjs <이미지> <x,y,w,h> <out.png> [--scale 4] [--grid 10] [--no-ruler]')
  process.exit(2)
}
const scale = Number(get('scale', 4))
const grid = Number(get('grid', 10))
const ruler = !get('no-ruler')

const { img, width, height } = await openNormalized(resolveRef(src))
const r = clampRect(parseRect(rectStr), width, height)
const ML = ruler ? 46 : 0
const MT = ruler ? 20 : 0
const cw = r.w * scale
const ch = r.h * scale

let pipeline = sharp(await img.extract({ left: r.x, top: r.y, width: r.w, height: r.h }).png().toBuffer())
  .resize(cw, ch, { kernel: 'nearest' })

if (ruler) {
  // 눈금 간격: 화면에서 최소 28px 이상 떨어지게 라벨을 단다.
  let labelEvery = grid
  while (labelEvery * scale < 34) labelEvery += grid
  const parts = []
  const firstX = Math.ceil(r.x / grid) * grid
  for (let x = firstX; x <= r.x + r.w; x += grid) {
    const px = ML + (x - r.x) * scale
    const major = x % labelEvery === 0
    parts.push(`<line x1="${px}" y1="${MT - (major ? 8 : 4)}" x2="${px}" y2="${MT + ch}" stroke="${major ? 'rgba(0,160,255,0.55)' : 'rgba(0,160,255,0.22)'}" stroke-width="1"/>`)
    if (major) parts.push(`<text x="${px + 2}" y="${MT - 9}" font-size="11" font-family="Arial, sans-serif" fill="#000">${x}</text>`)
  }
  const firstY = Math.ceil(r.y / grid) * grid
  for (let y = firstY; y <= r.y + r.h; y += grid) {
    const py = MT + (y - r.y) * scale
    const major = y % labelEvery === 0
    parts.push(`<line x1="${ML - (major ? 8 : 4)}" y1="${py}" x2="${ML + cw}" y2="${py}" stroke="${major ? 'rgba(0,160,255,0.55)' : 'rgba(0,160,255,0.22)'}" stroke-width="1"/>`)
    if (major) parts.push(`<text x="2" y="${py + 4}" font-size="11" font-family="Arial, sans-serif" fill="#000">${y}</text>`)
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ML + cw}" height="${MT + ch}">${parts.join('')}</svg>`
  pipeline = sharp(
    await pipeline.extend({ top: MT, left: ML, bottom: 0, right: 0, background: '#ffffff' }).png().toBuffer(),
  ).composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
}

const file = abs(out)
ensureDir(file)
await pipeline.png().toFile(file)
console.log(`저장: ${file}  (원본 영역 ${r.x},${r.y},${r.w},${r.h} · ${scale}배 · 눈금 ${grid}px)`)
