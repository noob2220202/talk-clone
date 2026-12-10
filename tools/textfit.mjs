#!/usr/bin/env node
// 글자 맞춤: 기준 화면의 한 줄 글자와 똑같이 보이는 글자 크기·굵기·줄 위치를 찾는다.
//
// 사용법 (경로는 저장소 루트 기준, 좌표는 기준 프레임 u):
//   node tools/textfit.mjs <기준이미지|video1@t> <x,y,w,h> "<문자열>" [옵션]
//     x,y,w,h   그 글자 한 줄만 들어 있는 넉넉한 상자(다른 글자·아이콘이 들어가면 안 된다)
//     문자열    그 상자 안에 보이는 글자 그대로
//   옵션:
//     --weights 400,500,600,700   견줄 굵기(기본)
//     --ls <em>                   자간(기본 0). 폭은 맞는데 "위치 오차"가 크면 자간을 바꿔 다시 잰다
//     --font "<css font-family>"  다른 글꼴로 재 보기(기본: 앱 기본 글꼴)
//     --tol <n>                   배경과 다르다고 볼 색 차이(기본 60, 흐린 글자는 30 정도로)
//
// 출력: 굵기마다
//   크기      기준과 잉크 폭이 같아지는 font-size (u). 앱에서는 fs-<값> 으로 쓴다
//   높이오차  폭을 맞췄을 때 잉크 높이가 기준과 얼마나 다른가(글꼴이 달라 생기는 차이)
//   위치오차  글자 사이 빈칸들의 위치가 평균 몇 u 어긋나는가(자간·글꼴 차이의 척도)
//   진하기    잉크 상자 안이 얼마나 칠해졌는가(획 굵기의 척도). 기준 값과 가장 가까운 굵기를 고른다
//   줄중심y   그 굵기·크기로 그릴 때 줄 상자(line box)의 세로 중심이 놓여야 할 기준 y
//             → `leading-L` 인 줄이라면 줄 상자의 top = 줄중심y − L/2
import fs from 'node:fs'
import { abs, loadRaw, parseArgs, parseRect, clampRect, resolveRef } from './lib.mjs'
import { capture, launch } from './shot.mjs'

const { positional, get } = parseArgs(process.argv.slice(2))
const [refArg, rectArg, text] = positional
if (!refArg || !rectArg || !text) {
  console.error('사용법: node tools/textfit.mjs <기준이미지|video1@t> <x,y,w,h> "<문자열>" [--weights 400,500,600,700] [--ls em] [--font css] [--tol 60]')
  process.exit(2)
}
const weights = String(get('weights', '400,500,600,700')).split(',').map(Number)
const tol = Number(get('tol', 60))
const ls = get('ls', '0')
const font = get('font')

/** 상자에서 가장 흔한 색(=배경)을 구한다. */
function background(img, r) {
  const hist = new Map()
  for (let y = r.y; y < r.y + r.h; y++)
    for (let x = r.x; x < r.x + r.w; x++) {
      const o = (y * img.width + x) * 3
      // 압축 잡음을 뭉치기 위해 8단계로 양자화
      const key = ((img.data[o] >> 3) << 10) | ((img.data[o + 1] >> 3) << 5) | (img.data[o + 2] >> 3)
      const e = hist.get(key) ?? [0, 0, 0, 0]
      e[0]++; e[1] += img.data[o]; e[2] += img.data[o + 1]; e[3] += img.data[o + 2]
      hist.set(key, e)
    }
  let best = null
  for (const e of hist.values()) if (!best || e[0] > best[0]) best = e
  return [best[1] / best[0], best[2] / best[0], best[3] / best[0]]
}

/** 상자 안 글자(배경과 다른 픽셀)의 잉크 상자·진하기·세로 구간 경계를 구한다. */
function analyze(img, rect) {
  const r = clampRect(rect, img.width, img.height)
  const bg = background(img, r)
  const dist = new Float32Array(r.w * r.h)
  let max = 0
  for (let y = 0; y < r.h; y++)
    for (let x = 0; x < r.w; x++) {
      const o = ((r.y + y) * img.width + r.x + x) * 3
      const d = Math.hypot(img.data[o] - bg[0], img.data[o + 1] - bg[1], img.data[o + 2] - bg[2])
      dist[y * r.w + x] = d
      if (d > max) max = d
    }
  const cols = new Array(r.w).fill(0)
  const rows = new Array(r.h).fill(0)
  for (let y = 0; y < r.h; y++)
    for (let x = 0; x < r.w; x++)
      if (dist[y * r.w + x] > tol) { cols[x]++; rows[y]++ }
  const first = (a) => a.findIndex((v) => v > 0)
  const last = (a) => a.length - 1 - [...a].reverse().findIndex((v) => v > 0)
  const x0 = first(cols)
  if (x0 < 0) return null
  const x1 = last(cols), y0 = first(rows), y1 = last(rows)
  let sum = 0
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) sum += Math.min(1, dist[y * r.w + x] / max)
  const edges = []
  let on = false
  for (let x = x0; x <= x1 + 1; x++) {
    const v = x <= x1 && cols[x] > 0
    if (v !== on) { edges.push((x - x0) / (x1 - x0 + 1)); on = v }
  }
  return {
    x: r.x + x0, y: r.y + y0, w: x1 - x0 + 1, h: y1 - y0 + 1,
    ink: sum / ((x1 - x0 + 1) * (y1 - y0 + 1)),
    edges,
    touches: x0 === 0 || y0 === 0 || x1 === r.w - 1 || y1 === r.h - 1,
    color: bg,
  }
}

const refFile = resolveRef(refArg)
const refImg = await loadRaw(refFile)
const ref = analyze(refImg, parseRect(rectArg))
if (!ref) {
  console.error('상자 안에서 글자를 찾지 못했습니다. 상자 위치나 --tol 값을 확인하세요.')
  process.exit(1)
}
console.log(`기준 잉크 상자: x ${ref.x}..${ref.x + ref.w - 1}  y ${ref.y}..${ref.y + ref.h - 1}  (${ref.w} x ${ref.h})  진하기 ${ref.ink.toFixed(2)}  세로구간 ${ref.edges.length / 2}개`)
if (ref.touches) console.log('  ! 글자가 상자 가장자리에 닿아 있습니다. 상자를 더 넉넉하게 잡으세요(다른 글자는 들어가지 않게).')
if (/^video/.test(refArg)) console.log('  ! 영상 프레임은 확대한 것이라 흐립니다. 진하기·높이는 참고만 하고, 가능하면 스크린샷에서 재세요.')

const SLOT = 120 // TypeLab 의 줄 칸 높이(u)
const browser = await launch()
try {
  let size = 40
  let cells = null
  // 글자가 화면 폭을 넘치면 크기를 줄여 다시 그린다.
  for (; size >= 14; size = Math.round(size * 0.7)) {
    const q = new URLSearchParams({ text, weights: weights.join(','), size: String(size), ls })
    if (font) q.set('font', font)
    // 여러 작업이 동시에 돌려도 서로 덮어쓰지 않도록 프로세스마다 다른 임시 파일을 쓴다.
    const out = `compare/_tmp/_textfit/${process.pid}.png`
    const { problems } = await capture(browser, { route: `dev/type?${q}`, out, insets: { top: 0, bottom: 0 }, settle: 150 })
    for (const p of problems) console.log(`  ! ${p}`)
    const img = await loadRaw(out)
    fs.rmSync(abs(out), { force: true })
    cells = weights.map((_, i) => analyze(img, { x: 0, y: i * SLOT, w: img.width, h: SLOT }))
    if (cells.every((c) => c && c.x + c.w < img.width - 4)) break
  }
  console.log(`(후보는 ${size}u 로 그려서 잼${font ? `, 글꼴 ${font}` : ''}${ls !== '0' ? `, 자간 ${ls}em` : ''})`)
  let best = null
  weights.forEach((weight, i) => {
    const c = cells[i]
    if (!c) return console.log(`굵기 ${weight}: 글자를 찾지 못함`)
    const k = ref.w / c.w
    const fit = size * k
    const hErr = (c.h * k) / ref.h - 1
    const sameRuns = c.edges.length === ref.edges.length
    const prof = sameRuns
      ? Math.sqrt(c.edges.reduce((s, e, j) => s + (e - ref.edges[j]) ** 2, 0) / c.edges.length) * ref.w
      : NaN
    // 후보 줄 상자의 중심은 칸의 가운데(SLOT/2). 잉크 위쪽이 거기서 얼마나 떨어져 있는지를 기준 배율로 옮긴다.
    const inkTopFromCenter = (c.y - i * SLOT - SLOT / 2) * k
    const centerY = ref.y - inkTopFromCenter
    const inkErr = Math.abs(c.ink - ref.ink)
    if (!best || inkErr < best.inkErr) best = { weight, inkErr }
    console.log(
      `굵기 ${weight}: 크기 ${fit.toFixed(1)}u  높이오차 ${(hErr * 100 >= 0 ? '+' : '') + (hErr * 100).toFixed(0)}%  위치오차 ${sameRuns ? prof.toFixed(1) + 'u' : `구간 수 다름(${c.edges.length / 2})`}  진하기 ${c.ink.toFixed(2)}  줄중심y ${centerY.toFixed(1)}  (왼쪽 시작 x ${ref.x})`,
    )
  })
  if (best) console.log(`진하기가 가장 가까운 굵기: ${best.weight}  (어림값이다. 옆의 같은 종류 글자와 굵기가 같은지 눈으로도 확인할 것)`)
} finally {
  await browser.close()
}
