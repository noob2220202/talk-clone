import { useCallback, useEffect, useRef } from 'react'

/*
 * 오버레이의 onExited 를 "open 이 false 가 되어 닫힌 경우"에만 부른다.
 *
 * 왜: 주소로 연 시트를 OverlayOutlet 안에 두면, 뒤로 가기(시스템)로 주소가 바뀔 때도 닫히는 움직임이 재생된다
 * (AnimatePresence propagate). 그때 onExited(보통 navigate(-1))까지 부르면 history 를 한 번 더 뒤로 가 버린다.
 * 그 경우 open 은 여전히 true 이므로 open 으로 둘을 가른다.
 */
export function useExitedCallback(open: boolean, onExited: (() => void) | undefined) {
  const latest = useRef({ open, onExited })
  useEffect(() => {
    latest.current = { open, onExited }
  })
  return useCallback(() => {
    if (!latest.current.open) latest.current.onExited?.()
  }, [])
}
