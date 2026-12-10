import { useEffect, useRef, useState, type RefObject } from 'react'
import { animate } from 'motion/react'
import { PANEL_H, PANEL_MOTION, PANEL_VAR } from '@/screens/room/metrics'

/**
 * 이모티콘 패널 자리를 올리고 내린다(room-extras 3.1 · 3.3). 방 뿌리(rootRef)에 패널 높이(u 숫자)를 CSS 변수(PANEL_VAR)로 건다.
 * 입력줄·목록 끝·패널 상자는 그 변수로 높이를 정하므로(metrics BOTTOM_SPACE), 변수만 바꾸면 모두 같이 움직인다
 * (목록은 useFollowInputArea 가 입력줄 영역 높이 변화를 따라 스크롤 위치를 옮겨 아래를 붙인 채 올라간다).
 * 돌려주는 shown: 열려 있거나 닫히는 중이면 true(패널을 그리는 동안).
 */
export function usePanelLift(rootRef: RefObject<HTMLElement | null>, open: boolean): boolean {
  // 닫히는 중인지: open 이 true → false 로 바뀌는 렌더에서 켜고(React 의 "props 가 바뀔 때 state 맞추기" 꼴), 움직임이 끝나면 끈다
  const [prevOpen, setPrevOpen] = useState(open)
  const [closing, setClosing] = useState(false)
  if (open !== prevOpen) {
    setPrevOpen(open)
    setClosing(!open)
  }
  const value = useRef(0)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const target = open ? PANEL_H : 0
    if (value.current === target) return
    const controls = animate(value.current, target, {
      duration: PANEL_MOTION.duration,
      ease: PANEL_MOTION.ease,
      onUpdate: (v) => {
        value.current = v
        root.style.setProperty(PANEL_VAR, String(v))
      },
      onComplete: () => {
        if (open) return
        root.style.removeProperty(PANEL_VAR)
        setClosing(false)
      },
    })
    return () => controls.stop()
  }, [open, rootRef])

  return open || closing
}
