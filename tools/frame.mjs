#!/usr/bin/env node
// 영상에서 프레임을 뽑는다. 결과는 기준 프레임 크기(720x1600)로 확대된다.
//
// 사용법:
//   node tools/frame.mjs <1|2> <초> <out.png>                한 장
//   node tools/frame.mjs <1|2> --burst <시작초> <끝초> <fps> <outDir>   연속 프레임(전환·애니메이션 분석용)
//   --raw 를 붙이면 확대하지 않고 원본(480x1066)으로 저장
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { H, W, abs, config, extractFrame } from './lib.mjs'

const argv = process.argv.slice(2)
const raw = argv.includes('--raw')
const args = argv.filter((a) => a !== '--raw')
const video = args[0]
if (!config.videos[video]) {
  console.error('사용법: node tools/frame.mjs <1|2> <초> <out.png>  |  node tools/frame.mjs <1|2> --burst <시작> <끝> <fps> <outDir>')
  process.exit(2)
}
if (args[1] === '--burst') {
  const [t0, t1, fps, outDir] = [Number(args[2]), Number(args[3]), Number(args[4]), abs(args[5])]
  fs.mkdirSync(outDir, { recursive: true })
  const vf = [`fps=${fps}`]
  if (!raw) vf.push(`scale=${W}:${H}:flags=lanczos`)
  execFileSync(
    config.ffmpeg,
    ['-loglevel', 'error', '-y', '-ss', String(t0), '-to', String(t1), '-i', abs(config.videos[video]), '-vf', vf.join(','), path.join(outDir, 'f%03d.png')],
    { stdio: ['ignore', 'inherit', 'inherit'] },
  )
  const files = fs.readdirSync(outDir).filter((f) => /^f\d+\.png$/.test(f))
  console.log(`저장: ${outDir} (${files.length}장, f001 = ${t0}초, 간격 ${(1 / fps).toFixed(3)}초)`)
} else {
  const file = extractFrame(video, Number(args[1]), args[2], { raw })
  console.log(`저장: ${file}`)
}
