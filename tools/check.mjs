#!/usr/bin/env node
// 화면 묶음(spec)에 적힌 캡처를 모두 찍고 기준과 비교한다.
//
// 사용법:
//   node tools/check.mjs <spec이름> [캡처이름] [--empty]
//   spec 파일: tools/specs/<spec이름>.json
//   --empty  빈 계정으로 연다(주소에 seed=empty 를 붙인다 — shot.mjs --empty 와 같다. docs/EDITING.md 2.5절).
//            기준 화면은 데이터가 있는 화면이라 비교 숫자는 뜻이 없다. 페이지 오류·빈 화면을 보는 데 쓴다.
//            출력은 compare/<spec이름>/empty/ 로 간다(보통 검사 결과를 덮지 않게).
//            주지 않으면 주소에 아무것도 붙이지 않는다(개발 서버 기본값 = 예시 데이터).
//   {
//     "captures": [
//       {
//         "name": "friends-top",
//         "ref": "reference/screenshots/friends.jpg",      // 또는 "video1@12.5"
//         "route": "friends",
//         "steps": [ { "scrollY": 300 }, { "click": "[data-testid=x]" }, { "wait": 400 } ],
//         "masks": [ { "rect": [x, y, w, h], "why": "더미 이름이라 내용이 다름" } ],
//         "insets": { "top": 48, "bottom": 0, "keyboard": 620 },  // 생략하면 tools/config.json 값
//         "flags": { "promoTooltip": false },                   // 화면 상태 플래그(app/src/app/flags.ts)
//         "tol": 28
//       }
//     ]
//   }
// 출력: compare/<spec이름>/<캡처이름>.{shot,side,anaglyph,diff}.png  (--empty 이면 compare/<spec이름>/empty/…)
import fs from 'node:fs'
import { abs, config } from './lib.mjs'
import { capture, launch, normalizeSteps } from './shot.mjs'
import { compareImages, formatResult } from './compare.mjs'

const args = process.argv.slice(2)
const empty = args.includes('--empty')
const [specName, only] = args.filter((a) => a !== '--empty')
if (!specName) {
  console.error('사용법: node tools/check.mjs <spec이름> [캡처이름] [--empty]')
  process.exit(2)
}
const specFile = abs(`tools/specs/${specName}.json`)
if (!fs.existsSync(specFile)) {
  console.error(`spec 파일이 없습니다: ${specFile}`)
  process.exit(2)
}
const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'))
const list = spec.captures.filter((c) => !only || c.name === only)
if (!list.length) {
  console.error(`캡처를 찾지 못했습니다: ${only}`)
  process.exit(2)
}

const browser = await launch()
let failed = false
try {
  for (const c of list) {
    const prefix = `compare/${specName}/${empty ? 'empty/' : ''}${c.name}`
    console.log(`\n■ ${c.name}  (${c.route}  ↔  ${c.ref})`)
    try {
      const { problems } = await capture(browser, {
        route: c.route,
        out: `${prefix}.shot.png`,
        steps: normalizeSteps(c.steps),
        insets: c.insets === null ? null : c.insets ?? config.insets,
        flags: c.flags,
        time: c.time ?? config.fixedTime,
        empty,
      })
      for (const p of problems) console.log(`  ! ${p}`)
      const masks = [...(c.noDefaultMasks ? [] : config.defaultMasks), ...(c.masks ?? [])]
      const res = await compareImages({ ref: c.ref, shot: `${prefix}.shot.png`, out: prefix, masks, tol: c.tol ?? 28 })
      console.log(formatResult(res).split('\n').map((l) => '  ' + l).join('\n'))
    } catch (e) {
      failed = true
      console.log(`  실패: ${e.message}`)
      if (/ERR_CONNECTION_REFUSED/.test(e.message)) {
        console.log('  개발 서버가 꺼져 있습니다. 저장소 루트에서 `npm --prefix app run dev` 를 백그라운드로 실행하세요.')
      }
    }
  }
} finally {
  await browser.close()
}
if (failed) process.exitCode = 1
