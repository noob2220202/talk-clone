import { useCallback, useEffect, useMemo, useRef } from 'react'

/** 사용자가 직접 굴렸다고 보는 시간: 손가락·휠 입력 뒤 이만큼 안의 스크롤만 사용자의 것으로 본다(처음 맞추기·자동 이동은 제외) */
const USER_INPUT_WINDOW_MS = 1000
/** 스크롤 요소 안에서 받는 사용자 입력. 맨 아래로 버튼은 목록 밖에 있어 여기에 들지 않는다 */
const INPUT_EVENTS = ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'] as const

export type UserScrollInput = {
  /** 마지막 입력 뒤 1초 안이면 참: 지금 일어난 스크롤은 사용자가 굴린 것이다 */
  byUser: () => boolean
  /** 마지막 입력 시각(performance.now 기준). 입력이 없었으면 -Infinity */
  lastInputAt: () => number
  /** 지금까지의 입력을 잊는다. 코드가 스크롤을 넘겨받을 때(맨 아래로 버튼) 그 전에 굴린 것이 섞이지 않게 */
  forget: () => void
}

/**
 * 스크롤 요소 안의 손가락·휠·키 입력 시각을 기억한다.
 *
 * 왜: 스크롤 사건(scroll)만으로는 누가 옮겼는지 알 수 없다. 그런데 사용자가 굴린 스크롤에만 막대·날짜 칩을 띄우고(useScrollIndicator),
 * 사용자가 위로 굴렸을 때만 맨 아래 붙음을 푼다(usePinToBottom). 코드가 옮긴 스크롤(처음 맨 아래 맞추기, 끝에 붙이기, 맨 아래로 버튼)은 빼야 한다.
 * 두 훅이 같은 기준으로 가르도록 여기 한 곳에서 잰다.
 */
export function useUserScrollInput(scroller: HTMLElement | null): UserScrollInput {
  // 아직 입력이 없음. 0 으로 두면 페이지를 연 뒤 첫 1초(performance.now() < 1000)를 사용자 입력으로 잘못 보았다(검증 2026-12-10)
  const lastInput = useRef(Number.NEGATIVE_INFINITY)

  useEffect(() => {
    if (!scroller) return
    const onInput = () => {
      lastInput.current = performance.now()
    }
    INPUT_EVENTS.forEach((name) => scroller.addEventListener(name, onInput, { passive: true }))
    return () => INPUT_EVENTS.forEach((name) => scroller.removeEventListener(name, onInput))
  }, [scroller])

  const byUser = useCallback(() => performance.now() - lastInput.current < USER_INPUT_WINDOW_MS, [])
  const lastInputAt = useCallback(() => lastInput.current, [])
  const forget = useCallback(() => {
    lastInput.current = Number.NEGATIVE_INFINITY
  }, [])
  return useMemo(() => ({ byUser, lastInputAt, forget }), [byUser, lastInputAt, forget])
}
