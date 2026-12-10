#!/usr/bin/env node
// 앱 화면을 기준 프레임 크기(720x1600, 배율 1)로 캡처한다. 이 크기에서는 1u(기준 스크린샷 1px) = CSS 1px = 캡처 1px 이다.
//
// 사용법 (경로는 저장소 루트 기준):
//   node tools/shot.mjs <route> <out.png> [단계...]
//   route 는 앞의 "/" 없이 쓴다. 예) friends   chats/new   "dev/type?font=noto"
//   (Git Bash 가 "/"로 시작하는 인자를 윈도 경로로 바꿔 버리기 때문)
// 단계(쓴 순서대로 실행):
//   --wait <ms>            기다린다
//   --click <css>          클릭
//   --tap <css>            터치 탭
//   --scrollY <u>          [data-scroll-root] 요소를 scrollTop=u 로 (다른 대상: "<u>@<css>"). 보이는 것 중 마지막 요소가 대상
//   --wheel <dy>           화면 가운데에서 휠 스크롤(아래로 +)
//   --swipe <dy>           터치 스와이프로 내용물을 dy 만큼 스크롤(아래로 +)
//   --drag "x1,y1,x2,y2"   기준 프레임 좌표(u)로 드래그(포인터 이벤트)
//   --touchHold "<css>"    진짜 터치로 요소 가운데를 누르고 있다가 뗀다(CDP touchStart → 기본 700ms → touchEnd. 브라우저가 뗀 자리에 click 을 만든다).
//                          시간을 바꾸려면 "<ms>@<css>", 검사 명세에서는 { "touchHold": "<css>", "ms": 700 }. 보이는 것 중 마지막 요소가 대상
//   --type "<css>=>글자"   입력
//   --press <key>          키 입력 (예: Enter, Escape)
//   --eval "<js>"          페이지에서 JS 실행
// 옵션:
//   --insets "위,아래[,키보드]"  시스템 영역 높이(u). 기본: tools/config.json 의 insets
//   --no-insets            시스템 영역 흉내를 끈다(화면 틀이 폭 480px 로 제한되므로 보통 쓰지 않는다)
//   --flags "이름=값,이름=값"   화면 상태 플래그(app/src/app/flags.ts)
//   --time <iso|none>      고정 시각(기본: tools/config.json 의 fixedTime)
//   --settle <ms>          캡처 직전 안정화 대기(기본 300)
//   --empty                빈 계정으로 연다: 주소에 seed=empty 를 붙인다(docs/EDITING.md 2.5절).
//                          주지 않으면 주소에 아무것도 붙이지 않는다 → 캡처는 늘 빈 브라우저 저장소라 개발 서버 기본값인 예시 데이터로 열린다
import { chromium } from 'playwright-core'
import { abs, config, ensureDir, parseArgs } from './lib.mjs'

export async function launch() {
  return chromium.launch({ channel: config.browserChannel, headless: true })
}

async function runStep(page, step) {
  const [kind, value] = step
  switch (kind) {
    case 'wait':
      return page.waitForTimeout(Number(value))
    case 'click':
      return page.click(value, { timeout: 5000 })
    case 'tap':
      return page.tap(value, { timeout: 5000 })
    case 'scrollY': {
      const [y, sel] = String(value).split('@')
      return page.evaluate(
        ([top, selector]) => {
          const els = [...document.querySelectorAll(selector)].filter((el) => el.getClientRects().length > 0)
          const el = els[els.length - 1]
          if (!el) throw new Error(`스크롤 대상을 찾지 못했습니다: ${selector}`)
          el.scrollTop = top
        },
        [Number(y), sel ?? '[data-scroll-root]'],
      )
    }
    case 'wheel':
      await page.mouse.move(config.viewport.width / 2, config.viewport.height / 2)
      return page.mouse.wheel(0, Number(value))
    case 'swipe': {
      const cdp = await page.context().newCDPSession(page)
      await cdp.send('Input.synthesizeScrollGesture', {
        x: config.viewport.width / 2,
        y: config.viewport.height / 2,
        yDistance: -Number(value),
        speed: 1200,
        gestureSourceType: 'touch',
      })
      return cdp.detach()
    }
    case 'drag': {
      const [x1, y1, x2, y2] = String(value).split(',').map(Number)
      await page.mouse.move(x1, y1)
      await page.mouse.down()
      await page.mouse.move(x2, y2, { steps: 16 })
      return page.mouse.up()
    }
    case 'type': {
      const idx = String(value).indexOf('=>')
      if (idx < 0) throw new Error('--type 은 "<css>=>글자" 형식입니다')
      return page.fill(value.slice(0, idx), value.slice(idx + 2))
    }
    case 'touchHold': {
      // 길게 누름 메뉴가 터치로 손을 뗄 때 닫히지 않는지 보려면 tap·click·eval 로는 안 된다(docs/requests/video3-room.md 5)
      const m = /^(\d+)@(.+)$/.exec(String(value))
      const selector = m ? m[2] : String(value)
      const ms = m ? Number(m[1]) : Number(step[2]?.ms ?? 700)
      const point = await page.evaluate((sel) => {
        const els = [...document.querySelectorAll(sel)].filter((el) => el.getClientRects().length > 0)
        const el = els[els.length - 1]
        if (!el) return null
        const r = el.getBoundingClientRect()
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      }, selector)
      if (!point) throw new Error(`누를 요소를 찾지 못했습니다: ${selector}`)
      const cdp = await page.context().newCDPSession(page)
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
      await page.waitForTimeout(ms)
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      return cdp.detach()
    }
    case 'press':
      return page.keyboard.press(value)
    case 'eval':
      return page.evaluate(value)
    default:
      throw new Error(`알 수 없는 단계: ${kind}`)
  }
}

const STEP_KINDS = ['wait', 'click', 'tap', 'scrollY', 'wheel', 'swipe', 'drag', 'touchHold', 'type', 'press', 'eval']

/**
 * route 를 "/friends" 꼴로 정리한다. 앞의 "/" 는 있어도 되고 없어도 된다.
 * Git Bash 는 "/"로 시작하는 인자를 "C:/Program Files/Git/friends" 처럼 바꿔 버리므로 그것도 되돌린다.
 */
export function normalizeRoute(route) {
  if (/^https?:/.test(route)) return route
  const mangled = /^[A-Za-z]:[\\/](?:.*?[\\/])?Git[\\/](.*)$/.exec(route)
  const clean = (mangled ? mangled[1] : route).replace(/\\/g, '/')
  return '/' + clean.replace(/^\/+/, '')
}

/**
 * --empty: 주소에 seed=empty 를 붙인다. 개발 서버의 앱이 저장소를 빈 계정으로 만든다(app/src/data/bootstrap.ts).
 * 주소에 이미 있는 값(?view=feed 등)은 그대로 두고 seed 만 더한다.
 */
export function withEmptySeed(url) {
  // URL 객체로 다시 쓰면 다른 값의 표기(%20 → + 등)까지 바뀌므로 글자로 붙인다.
  const hashAt = url.indexOf('#')
  const head = hashAt < 0 ? url : url.slice(0, hashAt)
  const hash = hashAt < 0 ? '' : url.slice(hashAt)
  return `${head}${head.includes('?') ? '&' : '?'}seed=empty${hash}`
}

/** 한 화면을 캡처한다. 반환값: { file, problems[] } */
export async function capture(browser, { route, out, steps = [], insets = config.insets, flags, time = config.fixedTime, settle = 300, empty = false }) {
  const { width, height, dpr } = config.viewport
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: dpr,
    isMobile: true,
    hasTouch: true,
    locale: 'ko-KR',
    timezoneId: 'Asia/Seoul',
    colorScheme: 'light',
  })
  try {
    if (insets) await context.addInitScript((v) => { window.__DEVICE_INSETS__ = v }, insets)
    if (flags) await context.addInitScript((v) => { window.__FLAGS__ = v }, flags)
    const page = await context.newPage()
    const problems = []
    page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))
    page.on('console', (m) => { if (m.type() === 'error') problems.push(`console.error: ${m.text()}`) })
    if (time && time !== 'none') await page.clock.setFixedTime(new Date(time))
    const target = normalizeRoute(route)
    const base = /^https?:/.test(target) ? target : config.baseUrl + target
    const url = empty ? withEmptySeed(base) : base
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(settle)
    for (const step of steps) await runStep(page, step)
    if (steps.length) await page.waitForTimeout(settle)
    const file = abs(out)
    ensureDir(file)
    await page.screenshot({ path: file })
    return { file, problems }
  } finally {
    await context.close()
  }
}

/** spec/CLI 양쪽에서 쓰는 단계 표기를 [kind, value] 배열로 정규화한다. */
export function normalizeSteps(steps = []) {
  return steps.map((s) => {
    if (Array.isArray(s)) return s
    const kind = Object.keys(s).find((k) => STEP_KINDS.includes(k))
    if (!kind) throw new Error(`알 수 없는 단계: ${JSON.stringify(s)}`)
    // 셋째 칸: 단계 객체 전체(touchHold 의 ms 처럼 덧붙인 값)
    return [kind, s[kind], s]
  })
}

function parseInsets(s) {
  if (!s) return config.insets
  const [top = 0, bottom = 0, keyboard = 0] = String(s).split(',').map(Number)
  return { top, bottom, keyboard }
}

function parseFlags(s) {
  if (!s) return undefined
  const out = {}
  for (const pair of String(s).split(',')) {
    const idx = pair.indexOf('=')
    if (idx < 0) continue
    const v = pair.slice(idx + 1)
    out[pair.slice(0, idx)] = v === 'true' ? true : v === 'false' ? false : Number.isNaN(Number(v)) ? v : Number(v)
  }
  return out
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())
if (isMain) {
  const { positional, flags: cliFlags, get } = parseArgs(process.argv.slice(2), ['no-insets', 'empty'])
  const [route, out] = positional
  if (!route || !out) {
    console.error('사용법: node tools/shot.mjs <route> <out.png> [--scrollY n] [--click css] [--wait ms] ...')
    process.exit(2)
  }
  const steps = cliFlags.filter(([n]) => STEP_KINDS.includes(n))
  const browser = await launch()
  try {
    const { file, problems } = await capture(browser, {
      route,
      out,
      steps,
      insets: get('no-insets') ? null : parseInsets(get('insets')),
      flags: parseFlags(get('flags')),
      time: get('time', config.fixedTime),
      settle: Number(get('settle', 300)),
      empty: get('empty', false) === true,
    })
    console.log(`저장: ${file}`)
    if (problems.length) {
      console.log('페이지 오류:')
      for (const p of problems) console.log('  ' + p)
    }
  } catch (e) {
    console.error(`캡처 실패: ${e.message}`)
    if (/ERR_CONNECTION_REFUSED/.test(e.message)) {
      console.error('개발 서버가 꺼져 있습니다. 저장소 루트에서 `npm --prefix app run dev` 를 백그라운드로 실행하세요.')
    }
    process.exitCode = 1
  } finally {
    await browser.close()
  }
}
