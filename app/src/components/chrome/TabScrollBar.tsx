import { type Ref, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { getFlag } from '@/app/flags'
import { getUnitPx } from '@/app/unit'

/*
 * 탭 본문 오른쪽 끝의 스크롤 막대(안드로이드 목록의 막대). TabScreen 이 그린다 — 화면에서 따로 쓰지 않는다.
 * 근거: docs/spec/chrome.md 4.1절. video1 원본 프레임(가변 프레임 그대로)에서 잼 — 채팅 73.5~86.5초, 친구 5~13.5초, 소식 19~26초.
 *
 * 생김새(u):
 *   - 화면 오른쪽 끝에 붙은 폭 8.5 막대. 흰 바탕 위 밝기 175~176 = 검정 31%. 끝은 네모로 보인다(둥근 끝이라도 1.5 이하라 구별 안 됨).
 *   - 길이 = 트랙 × 보이는 길이 ÷ 내용 길이. 내용이 길수록 짧다(채팅 전체 약 127, 안읽음 약 318, 소식은 내용이 붙을수록 369 → 214).
 *     가장 짧을 때 16.5(친구 1496명 목록).
 *   - 트랙은 머리 영역 바로 아래(맨 위에서 250.5)에서 시작하고 길이는 본문 높이. 머리 영역이 숨으면 트랙도 함께 올라가
 *     상태바 밑 그라데이션 아래까지 들어간다(친구 9.60~9.66초: 216 → 42 → 그라데이션 밑).
 *     그래서 막대 길이는 머리 영역이 숨는 동안에도 그대로다(안읽음 82.43~82.50초: 189 → 43.5, 길이 310~321).
 *   - 위치 = 트랙 위 끝 + (트랙 − 막대) × 스크롤 양 ÷ (내용 − 보이는 길이). 머리 영역이 숨고 나타나는 동안은 스크롤 양에 넣지 않는다.
 * 움직임:
 *   - 스크롤하면 그 프레임에 바로 다 보인다(서서히 나타나지 않음). 사라지는 중에 다시 스크롤해도 바로 다 보인다.
 *   - 마지막으로 움직이고 0.4초 뒤부터 0.25초 동안 일정한 빠르기로 옅어진다(멈춤 → 옅어지기 시작 0.37~0.49초 다섯 번, 옅어지는 시간 0.24~0.27초 네 번).
 *   - 목록이 처음 뜰 때(5.18·7.76·20.16초) 가만히 있어도 보였다가 0.5~1.1초 뒤 옅어지는 장면이 있으나, 머무는 시간이 들쭉날쭉해 규칙을 못 정해 하지 않는다.
 * 검사용 플래그 tabScrollBar: 'show' = 늘 보임(스크롤 중인 기준 프레임과 겹쳐 볼 때), 'hide' = 그리지 않음.
 */

/** 막대를 그리는 데 쓰는 값(모두 CSS px). 안드로이드 스크롤 막대의 range·extent·offset 과 같은 뜻 */
export type ScrollBarMetrics = {
  /** 내용 전체 길이 */
  range: number
  /** 한 번에 보이는 길이 */
  extent: number
  /** 지금 스크롤된 양(0 ~ range − extent) */
  offset: number
  /** 트랙 위 끝(TabScreen 바탕 상자 기준 y) */
  trackTop: number
  /** 트랙 길이 */
  trackLength: number
}

export type TabScrollBarHandle = {
  /** 스크롤했을 때 부른다: 막대를 옮기고 바로 보이게 한 뒤, 움직임이 멈추면 사라지게 한다 */
  awaken: () => void
}

/** 가장 짧은 길이(u) */
const MIN_LENGTH = 16.5
/** 마지막 움직임 → 옅어지기 시작(ms) */
const HIDE_DELAY_MS = 400
/** 옅어지는 시간(ms), 일정한 빠르기 */
const FADE_MS = 250

type Mode = 'auto' | 'show' | 'hide'

function modeFromFlag(): Mode {
  const value: string = getFlag('tabScrollBar', 'auto')
  return value === 'show' || value === 'hide' ? value : 'auto'
}

/** 막대 자리를 정한다. 내용이 한 화면에 다 들어가 막대가 없으면 false */
function place(el: HTMLElement, m: ScrollBarMetrics): boolean {
  if (m.range <= m.extent + 0.5 || m.trackLength <= 0) return false
  const length = Math.max(MIN_LENGTH * getUnitPx(), (m.trackLength * m.extent) / m.range)
  const ratio = Math.min(1, Math.max(0, m.offset / (m.range - m.extent)))
  el.style.height = `${length}px`
  el.style.transform = `translateY(${m.trackTop + Math.max(0, m.trackLength - length) * ratio}px)`
  return true
}

type TabScrollBarProps = {
  ref?: Ref<TabScrollBarHandle>
  /** 지금 값을 잰다(TabScreen 이 줌). 아직 잴 수 없으면 null */
  measure: () => ScrollBarMetrics | null
}

export function TabScrollBar({ ref, measure }: TabScrollBarProps) {
  const elRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef(measure)
  const timer = useRef<number | undefined>(undefined)
  const [mode] = useState(modeFromFlag)

  useLayoutEffect(() => {
    measureRef.current = measure
  }, [measure])

  useImperativeHandle(
    ref,
    () => ({
      awaken() {
        const el = elRef.current
        const m = measureRef.current()
        if (!el || !m || mode === 'hide') return
        window.clearTimeout(timer.current)
        el.style.transition = 'none'
        if (!place(el, m)) {
          el.style.opacity = '0'
          return
        }
        el.style.opacity = '1'
        if (mode === 'show') return
        timer.current = window.setTimeout(() => {
          el.style.transition = `opacity ${FADE_MS}ms linear`
          el.style.opacity = '0'
        }, HIDE_DELAY_MS)
      },
    }),
    [mode],
  )

  // 'show': 스크롤이 없어도 늘 지금 자리에 보인다(내용 길이가 늦게 정해지는 가상 목록도 따라가게 매 프레임 다시 잼).
  useEffect(() => {
    if (mode !== 'show') return
    let frame = 0
    const tick = () => {
      const el = elRef.current
      const m = measureRef.current()
      if (el && m) el.style.opacity = place(el, m) ? '1' : '0'
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [mode])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  if (mode === 'hide') return null
  return (
    <div
      ref={elRef}
      aria-hidden="true"
      data-testid="tab-scroll-thumb"
      className="pointer-events-none absolute top-0 right-0 z-5 w-8.5 bg-black/31 opacity-0"
    />
  )
}
