import { useCallback, useEffect, useRef, useState } from 'react'
import { SCROLL_DOWN_MOTION } from '@/screens/room/metrics'
import type { UserScrollInput } from '@/screens/room/useUserScrollInput'

/** 누른 뒤 t초에 간 거리의 비율(0~1). 잰 표(SCROLL_DOWN_MOTION)의 이웃한 두 점 사이를 직선으로 잇는다 */
export function scrollDownProgress(t: number): number {
  const table = SCROLL_DOWN_MOTION
  if (t <= 0) return 0
  for (let i = 1; i < table.length; i++) {
    const [t1, p1] = table[i]
    if (t < t1) {
      const [t0, p0] = table[i - 1]
      return p0 + ((p1 - p0) * (t - t0)) / (t1 - t0)
    }
  }
  return 1
}

type ScrollToBottomEvents = {
  /** 움직이기 시작할 때(막대·칩을 띄운다) */
  onStart: () => void
  /** 끝에 닿았을 때(막대·칩을 숨기기 시작한다). 사용자가 도중에 넘겨받으면 부르지 않는다 */
  onArrive: () => void
}

/**
 * 맨 아래로 버튼의 이동(명세 3절): 잰 표대로 0.284초 동안 프레임마다 scrollTop 을 직접 옮긴다.
 *
 * 왜 직접 옮기나: 브라우저의 부드러운 스크롤(behavior: 'smooth')은 시간과 곡선을 브라우저가 정한다.
 * 캡처에 쓰는 Edge(headless)에서는 한 프레임 만에 끝까지 가서(남은 2766 → 0, 점검 2026-12-10) 기준(약 0.28초)과 달랐고 캡처로 확인할 수도 없었다.
 * - 끝 위치는 프레임마다 다시 잰다: 가상 목록은 지나가는 줄을 그리며 높이를 재므로 움직이는 중에 전체 높이가 바뀐다.
 * - 움직이는 동안은 맨 아래 붙음이 풀려 있다(위에서 시작했으므로). 마지막 프레임에 끝에 닿으면 usePinToBottom 이 다시 붙인다.
 * - 누르기 전의 손 입력은 잊는다(input.forget): 그 입력 뒤 1초 안이라도 이 이동은 사용자가 굴린 것이 아니다.
 * - 사용자가 도중에 목록을 만지면(휠·손가락) 그 자리에서 멈추고 넘긴다.
 * moving: 움직이는 동안 참. 기준은 이동 중에는 맨 아래로 버튼을 그대로 두고 맨 아래에 닿은 뒤에 숨겼다(22.369 닿음 → 22.40~22.47 옅어짐).
 */
export function useScrollToBottom(
  scroller: HTMLElement | null,
  input: UserScrollInput,
  events: ScrollToBottomEvents,
): { scrollToBottom: () => void; moving: boolean } {
  const frame = useRef(0)
  const [moving, setMoving] = useState(false)
  const eventsRef = useRef(events)
  useEffect(() => {
    eventsRef.current = events
  })
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const scrollToBottom = useCallback(() => {
    if (!scroller) return
    cancelAnimationFrame(frame.current)
    input.forget()
    const from = scroller.scrollTop
    const startedAt = performance.now()
    setMoving(true)
    eventsRef.current.onStart()
    const step = (time: number) => {
      if (input.lastInputAt() > startedAt) {
        frame.current = 0
        setMoving(false)
        return
      }
      // rAF 의 시각은 그 프레임의 시작이라 누른 순간보다 조금 앞설 수 있다
      const progress = scrollDownProgress(Math.max(0, time - startedAt) / 1000)
      const end = scroller.scrollHeight - scroller.clientHeight
      scroller.scrollTop = from + (end - from) * progress
      if (progress < 1) {
        frame.current = requestAnimationFrame(step)
        return
      }
      frame.current = 0
      setMoving(false)
      eventsRef.current.onArrive()
    }
    frame.current = requestAnimationFrame(step)
  }, [scroller, input])

  return { scrollToBottom, moving }
}
