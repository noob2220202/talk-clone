#!/usr/bin/env node
// 모든 검사 명세(tools/specs/*.json)의 캡처를 찍어 기준과 비교하고, 한눈에 보는 갤러리를 만든다.
//
// 사용법:
//   node tools/report.mjs            전체
//   node tools/report.mjs chats more 일부 묶음만
// 출력:
//   compare/index.html               갤러리(브라우저로 연다)
//   compare/summary.json             숫자 요약
//   compare/_report/<묶음>/<이름>.{shot,side,anaglyph,diff}.png
//
// 주의: 갤러리에는 기준 화면(개인정보 포함)이 그대로 들어간다. compare/ 폴더를 밖으로 내보내지 않는다.
import fs from 'node:fs'
import path from 'node:path'
import { H, W, abs, config } from './lib.mjs'
import { capture, launch, normalizeSteps } from './shot.mjs'
import { compareImages } from './compare.mjs'

const only = process.argv.slice(2)
const specDir = abs('tools/specs')
const specNames = fs
  .readdirSync(specDir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => f.replace(/\.json$/, ''))
  .filter((n) => !only.length || only.includes(n))
  .sort()

if (!specNames.length) {
  console.error('검사 명세가 없습니다: tools/specs/*.json')
  process.exit(2)
}

/** 마스크가 화면의 몇 %를 가리는지(겹치는 마스크는 한 번만 센다). */
function maskedRatio(masks) {
  const grid = new Uint8Array(W * H)
  for (const m of masks) {
    const [mx, my, mw, mh] = Array.isArray(m) ? m : m.rect
    for (let y = Math.max(0, my); y < Math.min(H, my + mh); y++) grid.fill(1, y * W + Math.max(0, mx), y * W + Math.min(W, mx + mw))
  }
  let n = 0
  for (let i = 0; i < grid.length; i++) n += grid[i]
  return n / grid.length
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const pct = (v) => (v * 100).toFixed(2) + '%'

const browser = await launch()
const rows = []
try {
  for (const specName of specNames) {
    let spec
    try {
      spec = JSON.parse(fs.readFileSync(path.join(specDir, `${specName}.json`), 'utf8'))
    } catch (e) {
      rows.push({ spec: specName, name: '(명세 읽기 실패)', error: e.message })
      continue
    }
    for (const c of spec.captures ?? []) {
      const prefix = `compare/_report/${specName}/${c.name}`
      const row = { spec: specName, name: c.name, route: c.route, ref: c.ref, note: c.note ?? '', masks: c.masks ?? [] }
      process.stdout.write(`■ ${specName}/${c.name} … `)
      try {
        const { problems } = await capture(browser, {
          route: c.route,
          out: `${prefix}.shot.png`,
          steps: normalizeSteps(c.steps),
          insets: c.insets === null ? null : c.insets ?? config.insets,
          flags: c.flags,
          time: c.time ?? config.fixedTime,
        })
        const masks = [...(c.noDefaultMasks ? [] : config.defaultMasks), ...(c.masks ?? [])]
        const res = await compareImages({ ref: c.ref, shot: `${prefix}.shot.png`, out: prefix, masks, tol: c.tol ?? 28 })
        row.mismatch = res.mismatch
        row.masked = maskedRatio(masks)
        row.problems = problems
        row.hot = res.bands.filter((b) => b.mismatch > 0.02).map((b) => `${b.y0}-${b.y1}: ${(b.mismatch * 100).toFixed(1)}%`)
        console.log(`불일치 ${pct(res.mismatch)}, 가림 ${pct(row.masked)}${problems.length ? `, 페이지 오류 ${problems.length}` : ''}`)
      } catch (e) {
        row.error = e.message.split('\n')[0]
        console.log(`실패: ${row.error}`)
      }
      rows.push(row)
    }
  }
} finally {
  await browser.close()
}

fs.writeFileSync(abs('compare/summary.json'), JSON.stringify(rows.map(({ masks, ...r }) => ({ ...r, maskCount: masks?.length ?? 0 })), null, 2))

const bySpec = new Map()
for (const r of rows) bySpec.set(r.spec, [...(bySpec.get(r.spec) ?? []), r])

const summaryRows = [...bySpec.entries()]
  .map(([spec, list]) => {
    const ok = list.filter((r) => r.mismatch !== undefined)
    const avg = ok.length ? ok.reduce((s, r) => s + r.mismatch, 0) / ok.length : NaN
    const max = ok.length ? Math.max(...ok.map((r) => r.mismatch)) : NaN
    const errors = list.filter((r) => r.error).length
    const problems = list.reduce((s, r) => s + (r.problems?.length ?? 0), 0)
    return `<tr><td><a href="#${esc(spec)}">${esc(spec)}</a></td><td>${list.length}</td><td>${Number.isNaN(avg) ? '-' : pct(avg)}</td><td>${Number.isNaN(max) ? '-' : pct(max)}</td><td>${errors || ''}</td><td>${problems || ''}</td></tr>`
  })
  .join('\n')

const sections = [...bySpec.entries()]
  .map(([spec, list]) => {
    const cards = list
      .map((r) => {
        if (r.error) return `<article><h3>${esc(r.name)}</h3><p class="bad">실패: ${esc(r.error)}</p></article>`
        const base = `_report/${encodeURIComponent(spec)}/${encodeURIComponent(r.name)}`
        const maskList = r.masks.length
          ? `<details><summary>가린 곳 ${r.masks.length}개 (화면의 ${pct(r.masked)})</summary><ul>${r.masks.map((m) => `<li><code>${esc((Array.isArray(m) ? m : m.rect).join(', '))}</code> ${esc(m.why ?? '')}</li>`).join('')}</ul></details>`
          : `<p class="dim">가린 곳: 상태바·제스처 손잡이만 (화면의 ${pct(r.masked)})</p>`
        return `<article>
  <h3>${esc(r.name)}</h3>
  <p><b>불일치 ${pct(r.mismatch)}</b> · 주소 <code>/${esc(r.route)}</code> · 기준 <code>${esc(r.ref)}</code></p>
  ${r.note ? `<p>${esc(r.note)}</p>` : ''}
  ${r.hot.length ? `<p class="dim">차이가 큰 구간(y): ${esc(r.hot.join(' | '))}</p>` : ''}
  ${r.problems.length ? `<p class="bad">페이지 오류: ${esc(r.problems.join(' / '))}</p>` : ''}
  ${maskList}
  <a href="${base}.side.png"><img loading="lazy" src="${base}.side.png" alt="기준 | 캡처 | 겹침"></a>
  <p class="links"><a href="${base}.anaglyph.png">겹침(원본 크기)</a> · <a href="${base}.diff.png">차이</a> · <a href="${base}.shot.png">캡처</a></p>
</article>`
      })
      .join('\n')
    return `<section id="${esc(spec)}"><h2>${esc(spec)}</h2>\n${cards}\n</section>`
  })
  .join('\n')

const html = `<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>겹침 비교 갤러리</title>
<style>
  body { font: 15px/1.6 system-ui, sans-serif; margin: 24px; color: #222; background: #fafafa; }
  h1 { font-size: 22px; } h2 { margin-top: 48px; border-bottom: 2px solid #222; padding-bottom: 4px; } h3 { margin: 0 0 4px; }
  table { border-collapse: collapse; } td, th { border: 1px solid #ccc; padding: 4px 10px; text-align: right; } td:first-child, th:first-child { text-align: left; }
  article { background: #fff; border: 1px solid #ddd; border-radius: 8px; padding: 16px; margin: 16px 0; }
  article img { max-width: 100%; border: 1px solid #eee; }
  .bad { color: #c00; font-weight: 600; } .dim { color: #777; } .links { margin: 4px 0 0; }
  code { background: #f0f0f0; padding: 1px 4px; border-radius: 3px; }
</style>
<h1>겹침 비교 갤러리</h1>
<p>각 그림은 왼쪽부터 <b>기준 화면 | 우리 캡처 | 겹침</b> 이다. 겹침에서 빨강은 기준에만 있는 것, 청록은 캡처에만 있는 것, 회색·검정은 일치하는 것이다. 푸르스름하게 덮인 곳은 비교에서 뺀(가린) 영역이다.</p>
<p class="dim">불일치율은 가린 곳을 뺀 나머지에서 색 차이가 허용 범위를 넘는 픽셀의 비율이다. 더미 글자와 글꼴 차이 때문에 0이 될 수는 없다. 이 폴더에는 기준 화면(개인정보)이 들어 있으니 밖으로 내보내지 않는다.</p>
<table>
<tr><th>묶음</th><th>캡처 수</th><th>평균 불일치</th><th>최대 불일치</th><th>실패</th><th>페이지 오류</th></tr>
${summaryRows}
</table>
${sections}
</html>
`
fs.writeFileSync(abs('compare/index.html'), html)
console.log(`\n갤러리: ${abs('compare/index.html')}  (캡처 ${rows.length}개)`)
if (rows.some((r) => r.error)) process.exitCode = 1
