#!/usr/bin/env node
// 영상 전체를 1초 간격으로 훑어볼 수 있는 색인 시트를 만든다(시각 라벨 포함).
//   node tools/sheets.mjs <1|2>
// 결과: reference/video<N>/frames/t###.jpg (원본 크기), reference/video<N>/sheets/sheet-##.jpg
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { abs, config } from './lib.mjs'

const video = process.argv[2]
if (!config.videos[video]) {
  console.error('사용법: node tools/sheets.mjs <1|2>')
  process.exit(2)
}
const base = abs(`reference/video${video}`)
const framesDir = path.join(base, 'frames')
const sheetsDir = path.join(base, 'sheets')
fs.mkdirSync(framesDir, { recursive: true })
fs.mkdirSync(sheetsDir, { recursive: true })

// 1초마다 한 장. t000 = 0초.
execFileSync(
  config.ffmpeg,
  ['-loglevel', 'error', '-y', '-i', abs(config.videos[video]), '-vf', 'fps=1:round=down', '-q:v', '3', '-start_number', '0', path.join(framesDir, 't%03d.jpg')],
  { stdio: ['ignore', 'inherit', 'inherit'] },
)
const frames = fs.readdirSync(framesDir).filter((f) => /^t\d+\.jpg$/.test(f)).sort()

const COLS = 5, ROWS = 2, TW = 360, TH = 800, LABEL = 34
for (let s = 0; s * COLS * ROWS < frames.length; s++) {
  const chunk = frames.slice(s * COLS * ROWS, (s + 1) * COLS * ROWS)
  const composites = []
  const labels = []
  for (let i = 0; i < chunk.length; i++) {
    const col = i % COLS, row = Math.floor(i / COLS)
    const left = col * TW, top = row * (TH + LABEL) + LABEL
    composites.push({ input: await sharp(path.join(framesDir, chunk[i])).resize(TW, TH, { fit: 'fill' }).toBuffer(), left, top })
    const t = Number(chunk[i].slice(1, 4))
    labels.push(`<rect x="${left}" y="${top - LABEL}" width="${TW}" height="${LABEL}" fill="#111"/><text x="${left + 10}" y="${top - 10}" font-size="22" font-family="Arial, sans-serif" fill="#fff">video${video}  t = ${t}s</text>`)
  }
  const width = COLS * TW, height = ROWS * (TH + LABEL)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${labels.join('')}</svg>`
  const out = path.join(sheetsDir, `sheet-${String(s + 1).padStart(2, '0')}.jpg`)
  await sharp({ create: { width, height, channels: 3, background: '#000' } })
    .composite([...composites, { input: Buffer.from(svg), left: 0, top: 0 }])
    .jpeg({ quality: 88 })
    .toFile(out)
}
console.log(`video${video}: 프레임 ${frames.length}장, 시트 ${Math.ceil(frames.length / (COLS * ROWS))}장 → ${base}`)
