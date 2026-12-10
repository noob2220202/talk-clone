import { useCallback, useEffect, useRef, useState } from 'react'
import { INDICATOR } from '@/screens/room/metrics'

/** 무엇이 띄웠나: 손(사용자가 굴림) · 맨 아래로 버튼(코드가 옮김). 칩이 나타나는 때와 모양이 다르다 */
export type IndicatorCause = 'hand' | 'auto'
/** 칩이 나타나기까지(ms) */
const CHIP_DELAY: Record<IndicatorCause, number> = { hand: INDICATOR.chipDelayMs, auto: INDICATOR.autoChipDelayMs }
/** 언제 숨기기 시작하나(ms): 손으로 굴렸으면 마지막 스크롤부터, 맨 아래로 버튼이면 끝에 닿은 때부터 센다 */
type HideAfter = { thumbMs: number; chipMs: number }
const AFTER_HAND: HideAfter = { thumbMs: INDICATOR.hideDelayMs, chipMs: INDICATOR.hideDelayMs }
const AFTER_AUTO: HideAfter = { thumbMs: INDICATOR.autoThumbHideMs, chipMs: INDICATOR.autoChipHideMs }

export type ScrollIndicatorState = {
  /** 스크롤 막대가 보이는지 */
  thumb: boolean
  /** 날짜 칩이 보이는지 */
  chip: boolean
  /** 칩을 무엇이 띄웠나(나타나는 모양을 고른다). 숨어 있을 때는 마지막 값 */
  chipCause: IndicatorCause
  /** 스크롤 사건마다 부른다. 사용자가 굴린 스크롤이면 띄우고, 마지막 스크롤 0.8초 뒤에 숨긴다 */
  onScroll: () => void
  /** 맨 아래로 버튼의 이동이 시작될 때: 사용자가 굴리지 않았어도 띄운다 */
  autoStart: () => void
  /** 맨 아래로 버튼의 이동이 끝에 닿았을 때: 잰 시간 뒤에 막대 → 칩 순서로 숨긴다 */
  autoEnd: () => void
}

/**
 * 스크롤 막대와 날짜 칩이 보이는 때를 정한다(명세 2.5·3절, 잰 값은 metrics 의 INDICATOR).
 * - 나타날 때: 막대는 바로. 날짜 칩은 손으로 굴리면 0.2초 뒤, 맨 아래로 버튼이면 0.08초 뒤(나타나는 모양도 다르다 — metrics INDICATOR).
 * - 숨을 때: 손으로 굴렸으면 0.8초 뒤 둘 다, 맨 아래로 버튼이면 끝에 닿고 막대 0.4초·칩 0.53초 뒤.
 *
 * 왜 따로: 예전에는 "스크롤 요소 안의 입력 뒤 1초 안의 스크롤"에만 띄워서, 목록 밖에 있는 맨 아래로 버튼으로 내릴 때는
 * 막대·칩이 아예 뜨지 않았다(기준은 뜬다 — 점검 2026-12-10). 손 스크롤과 버튼 이동은 숨는 시간도 달라 상태를 한곳에서 다룬다.
 * forced(플래그 roomScrollIndicator)면 늘 보인다(검사용).
 */
export function useScrollIndicator(scroller: HTMLElement | null, byUser: () => boolean, forced: boolean): ScrollIndicatorState {
  const [thumb, setThumb] = useState(false)
  const [chip, setChip] = useState(false)
  const [chipCause, setChipCause] = useState<IndicatorCause>('hand')
  /** 칩을 띄웠거나 띄우기로 했는지(나타나기를 기다리는 중) · 타이머들 */
  const timers = useRef({ chipWanted: false, chipShow: 0, thumbHide: 0, chipHide: 0 })

  const show = useCallback((cause: IndicatorCause) => {
    const t = timers.current
    window.clearTimeout(t.thumbHide)
    window.clearTimeout(t.chipHide)
    setThumb(true)
    if (!t.chipWanted) {
      t.chipWanted = true
      t.chipShow = window.setTimeout(() => {
        setChipCause(cause)
        setChip(true)
      }, CHIP_DELAY[cause])
    }
  }, [])

  const hideLater = useCallback(({ thumbMs, chipMs }: HideAfter) => {
    const t = timers.current
    window.clearTimeout(t.thumbHide)
    window.clearTimeout(t.chipHide)
    t.thumbHide = window.setTimeout(() => setThumb(false), thumbMs)
    t.chipHide = window.setTimeout(() => {
      window.clearTimeout(t.chipShow)
      t.chipWanted = false
      setChip(false)
    }, chipMs)
  }, [])

  const onScroll = useCallback(() => {
    if (!byUser()) return
    show('hand')
    hideLater(AFTER_HAND)
  }, [byUser, show, hideLater])
  const autoStart = useCallback(() => show('auto'), [show])
  const autoEnd = useCallback(() => hideLater(AFTER_AUTO), [hideLater])

  useEffect(() => {
    if (!scroller) return
    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => scroller.removeEventListener('scroll', onScroll)
  }, [scroller, onScroll])

  useEffect(() => {
    const t = timers.current
    return () => {
      window.clearTimeout(t.chipShow)
      window.clearTimeout(t.thumbHide)
      window.clearTimeout(t.chipHide)
    }
  }, [])

  return { thumb: forced || thumb, chip: forced || chip, chipCause, onScroll, autoStart, autoEnd }
}
