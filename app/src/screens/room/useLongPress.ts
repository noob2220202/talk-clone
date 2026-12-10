import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'
import { getUnitPx } from '@/app/unit'
import { swallowNextClick } from '@/screens/room/swallowNextClick'

/**
 * 길게 누름 판정 시간(ms)과 손가락이 움직여도 되는 거리(u).
 * 기준(screenshots3 #16)은 결과 화면 한 장뿐이라 얼마나 눌러야 열리는지는 자료가 없다(미확인) →
 * 안드로이드 기본값(AOSP ViewConfiguration: 길게 누름 400ms, 터치 흔들림 허용 8dp ≈ 1080폭 기기 2.625배 → 21px ≈ 14u)을 쓴다.
 */
const LONG_PRESS_MS = 400
const SLOP_U = 14

export type LongPressHandlers = {
  onPointerDown: (e: PointerEvent) => void
  onPointerMove: (e: PointerEvent) => void
  onPointerUp: () => void
  onPointerCancel: () => void
  onPointerLeave: () => void
  onContextMenu: (e: MouseEvent) => void
}

/**
 * 길게 누름이 걸린 뒤 그 손가락을 뗄 때까지 창 전체에서 듣는다.
 * - 손을 떼면(pointerup·pointercancel) 그 뒤의 click 하나를 먹는다(swallowNextClick — 메뉴의 어둠막이 손 밑을 덮었으므로
 *   click 이 어둠막에 떨어져 메뉴가 바로 닫혔다. 검수 2026-12-11). 마우스는 pointerup 이 어둠막으로 가므로 말풍선이 아니라 창에서 듣는다.
 * - 떼기 전에는 브라우저 자체의 길게 누름 메뉴(contextmenu)를 막는다: 그때 손 밑은 이미 어둠막·메뉴라 말풍선의 막기가 닿지 않는다.
 * - 다음 누름(pointerdown)이 오면 거둔다(손을 뗀 소식을 놓쳤어도 듣기가 남지 않게).
 * 돌려준 함수로 일찍 거둔다.
 */
function armRelease(pointerId: number): () => void {
  const onEnd = (e: globalThis.PointerEvent) => {
    if (e.pointerId !== pointerId) return
    disarm()
    swallowNextClick()
  }
  const onMenu = (e: Event) => e.preventDefault()
  function disarm() {
    window.removeEventListener('pointerup', onEnd, true)
    window.removeEventListener('pointercancel', onEnd, true)
    window.removeEventListener('pointerdown', disarm, true)
    window.removeEventListener('contextmenu', onMenu, true)
  }
  window.addEventListener('pointerup', onEnd, true)
  window.addEventListener('pointercancel', onEnd, true)
  window.addEventListener('pointerdown', disarm, true)
  window.addEventListener('contextmenu', onMenu, true)
  return disarm
}

/**
 * 말풍선을 길게 누르면 onLongPress. 그 전에 손을 떼거나 움직이면(스크롤) 취소한다.
 * 길게 누름이 된 뒤 손을 떼며 오는 click 은 어디에 떨어지든 먹는다(armRelease — 같은 누름이 메뉴를 닫거나 사진 공유 단추 등을 누르지 않게).
 * 브라우저 기본 길게 누름 메뉴(contextmenu)는 막는다. enabled 가 false 면(편집 모드) 아무것도 하지 않는다.
 */
export function useLongPress(onLongPress: () => void, enabled: boolean): LongPressHandlers {
  const timer = useRef<number | undefined>(undefined)
  const start = useRef<{ x: number; y: number } | null>(null)
  const latest = useRef(onLongPress)
  useEffect(() => {
    latest.current = onLongPress
  })

  const clear = () => {
    if (timer.current !== undefined) window.clearTimeout(timer.current)
    timer.current = undefined
    start.current = null
  }
  // 화면을 떠날 때 걸려 있는 판정만 치운다. 이미 걸린 길게 누름의 창 듣기(armRelease)는 손을 떼면 스스로 거둔다
  useEffect(() => clear, [])

  return {
    onPointerDown: (e) => {
      if (!enabled || e.button !== 0) return
      clear()
      start.current = { x: e.clientX, y: e.clientY }
      const pointerId = e.pointerId
      timer.current = window.setTimeout(() => {
        timer.current = undefined
        start.current = null
        armRelease(pointerId)
        latest.current()
      }, LONG_PRESS_MS)
    },
    onPointerMove: (e) => {
      const s = start.current
      if (!s) return
      if (Math.hypot(e.clientX - s.x, e.clientY - s.y) > SLOP_U * getUnitPx()) clear()
    },
    onPointerUp: clear,
    onPointerCancel: clear,
    onPointerLeave: clear,
    onContextMenu: (e) => {
      if (enabled) e.preventDefault()
    },
  }
}
