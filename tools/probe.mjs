#!/usr/bin/env node
// 이미지에서 숫자를 직접 읽는 도구. 눈대중 대신 이걸로 잰다.
// 이미지 자리에는 파일 경로나 "video1@12.5"를 쓸 수 있고, 좌표는 720x1600 기준이다.
//
//   node tools/probe.mjs px <img> <x,y> [x,y ...]
//       픽셀 색을 #rrggbb 로 출력
//   node tools/probe.mjs colors <img> <x,y,w,h> [--top 8]
//       영역 안의 주요 색(비율), 가장 어두운 색, 가장 밝은 색
//   node tools/probe.mjs ink <img> <x,y,w,h> [--bg auto|#rrggbb] [--tol 24] [--min 1]
//       배경과 다른 픽셀("잉크")의 경계 상자와, 잉크가 있는 행 구간/열 구간.
//       글자 한 줄의 위아래 끝, 아이콘의 정확한 상자, 요소 사이 간격을 잴 때 쓴다.
//   node tools/probe.mjs row <img> <y> [x0 x1] [--tol 10]
//   node tools/probe.mjs col <img> <x> [y0 y1] [--tol 10]
//       한 줄을 따라 색이 바뀌는 지점을 구간으로 출력. 박스의 가장자리를 찾을 때 쓴다.
import { clampRect, loadRaw, parseArgs, parseHex, parseRect, resolveRef, toHex } from './lib.mjs'

const [cmd, ...rest] = process.argv.slice(2)
const { positional, get } = parseArgs(rest)

function usage() {
  console.error('사용법: node tools/probe.mjs <px|colors|ink|row|col> <img> ... (파일 맨 위 주석 참고)')
  process.exit(2)
}
if (!cmd || !positional[0]) usage()

const img = await loadRaw(resolveRef(positional[0]))
const at = (x, y) => {
  const o = (y * img.width + x) * 3
  return [img.data[o], img.data[o + 1], img.data[o + 2]]
}
const dist = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]))

function dominant(r) {
  const buckets = new Map()
  for (let y = r.y; y < r.y + r.h; y++) {
    for (let x = r.x; x < r.x + r.w; x++) {
      const c = at(x, y)
      const key = ((c[0] >> 3) << 10) | ((c[1] >> 3) << 5) | (c[2] >> 3)
      let b = buckets.get(key)
      if (!b) buckets.set(key, (b = { n: 0, r: 0, g: 0, b: 0 }))
      b.n++; b.r += c[0]; b.g += c[1]; b.b += c[2]
    }
  }
  return [...buckets.values()]
    .sort((p, q) => q.n - p.n)
    .map((b) => ({ n: b.n, color: [b.r / b.n, b.g / b.n, b.b / b.n] }))
}

function runs(flags, offset) {
  const out = []
  let start = -1
  for (let i = 0; i <= flags.length; i++) {
    const on = i < flags.length && flags[i]
    if (on && start < 0) start = i
    if (!on && start >= 0) { out.push([start + offset, i - 1 + offset]); start = -1 }
  }
  return out
}

if (cmd === 'px') {
  for (const p of positional.slice(1)) {
    const [x, y] = p.split(',').map(Number)
    console.log(`${x},${y}  ${toHex(...at(x, y))}`)
  }
} else if (cmd === 'colors') {
  const r = clampRect(parseRect(positional[1]), img.width, img.height)
  const top = Number(get('top', 8))
  const list = dominant(r)
  const total = r.w * r.h
  console.log(`영역 ${r.x},${r.y},${r.w},${r.h}`)
  for (const b of list.slice(0, top)) console.log(`  ${toHex(...b.color)}  ${((b.n / total) * 100).toFixed(1)}%`)
  let dark = [255, 255, 255], light = [0, 0, 0]
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
    const c = at(x, y)
    if (c[0] + c[1] + c[2] < dark[0] + dark[1] + dark[2]) dark = c
    if (c[0] + c[1] + c[2] > light[0] + light[1] + light[2]) light = c
  }
  console.log(`  가장 어두운 색 ${toHex(...dark)} · 가장 밝은 색 ${toHex(...light)}`)
} else if (cmd === 'ink') {
  const r = clampRect(parseRect(positional[1]), img.width, img.height)
  const tol = Number(get('tol', 24))
  const min = Number(get('min', 1))
  const bgArg = get('bg', 'auto')
  const bg = bgArg === 'auto' ? dominant(r)[0].color : parseHex(bgArg)
  const rowCount = new Array(r.h).fill(0)
  const colCount = new Array(r.w).fill(0)
  for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
    if (dist(at(r.x + x, r.y + y), bg) > tol) { rowCount[y]++; colCount[x]++ }
  }
  const rowRuns = runs(rowCount.map((c) => c >= min), r.y)
  const colRuns = runs(colCount.map((c) => c >= min), r.x)
  console.log(`영역 ${r.x},${r.y},${r.w},${r.h} · 배경 ${toHex(...bg)} · 허용오차 ${tol}`)
  if (!rowRuns.length) {
    console.log('  잉크 없음')
  } else {
    const x0 = colRuns[0][0], x1 = colRuns[colRuns.length - 1][1]
    const y0 = rowRuns[0][0], y1 = rowRuns[rowRuns.length - 1][1]
    console.log(`  경계 상자: x ${x0}..${x1} (폭 ${x1 - x0 + 1}), y ${y0}..${y1} (높이 ${y1 - y0 + 1})  → rect ${x0},${y0},${x1 - x0 + 1},${y1 - y0 + 1}`)
    console.log(`  행 구간(y): ${rowRuns.map(([a, b]) => `${a}..${b}(${b - a + 1})`).join('  ')}`)
    console.log(`  열 구간(x): ${colRuns.map(([a, b]) => `${a}..${b}(${b - a + 1})`).join('  ')}`)
  }
} else if (cmd === 'row' || cmd === 'col') {
  const fixed = Number(positional[1])
  const limit = cmd === 'row' ? img.width : img.height
  const from = Math.max(0, Number(positional[2] ?? 0))
  const to = Math.min(limit - 1, Number(positional[3] ?? limit - 1))
  const tol = Number(get('tol', 10))
  const pick = (i) => (cmd === 'row' ? at(i, fixed) : at(fixed, i))
  let start = from
  let base = pick(from)
  const out = []
  for (let i = from + 1; i <= to + 1; i++) {
    const c = i <= to ? pick(i) : null
    if (!c || dist(c, base) > tol) {
      out.push(`${start}..${i - 1}(${i - start}) ${toHex(...base)}`)
      if (c) { start = i; base = c }
    }
  }
  console.log(`${cmd === 'row' ? `y=${fixed}` : `x=${fixed}`} · ${from}..${to} · 허용오차 ${tol}`)
  console.log('  ' + out.join('\n  '))
} else usage()
