import { useEffect, useState } from 'react'

/**
 * 스크롤 요소가 "방금" 스크롤되었는지. 마지막 스크롤 뒤 quietMs 가 지나면 false 로 돌아간다.
 * 스크롤 위치가 0 일 때의 스크롤 이벤트는 세지 않는다 — 보기 전환이 스크롤을 0 으로 되돌릴 때
 * 색인 막대가 나타나지 않게 하려는 것이다(video1 t025: 소식 → 친구로 돌아왔을 때 막대 없음).
 */
export function useRecentScroll(scroller: HTMLElement | null, quietMs: number): boolean {
  const [recent, setRecent] = useState(false)
  useEffect(() => {
    if (!scroller) return
    let timer = 0
    const onScroll = () => {
      if (scroller.scrollTop <= 0) return
      setRecent(true)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setRecent(false), quietMs)
    }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      scroller.removeEventListener('scroll', onScroll)
      window.clearTimeout(timer)
    }
  }, [scroller, quietMs])
  return recent
}
