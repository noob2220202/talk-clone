import { useCallback, useEffect, useRef, useState } from 'react'
import { getUnitPx } from '@/app/unit'
import { rowTime, type Row } from '@/screens/room/rows'

export type ScrollReadout = {
  /** 맨 아래까지 남은 거리(u) — 맨 아래로 버튼이 보이는지 */
  distance: number
  /** 0 = 맨 위, 1 = 맨 아래 — 스크롤 막대의 자리 */
  progress: number
  /** 보고 있는 줄(상단바 바로 아래)의 시각 — 날짜 칩의 글 */
  date: number | undefined
}

/**
 * 스크롤 위치에서 맨 아래로 버튼·막대·날짜 칩에 필요한 값을 읽는다. 스크롤 사건마다가 아니라 한 프레임에 한 번 읽는다
 * (빠르게 굴리면 사건이 프레임보다 자주 와서, 그때마다 줄 위치를 재고 다시 그리면 무겁다).
 *
 * 왜 따로: "지금 무엇을 보고 있나"는 막대가 보이는 때(useScrollIndicator)·맨 아래 붙음(usePinToBottom)과 상관없이 늘 같은 방법으로 읽는다.
 * requestRead 는 스크롤 사건 없이 화면 높이만 바뀌었을 때(키보드, useFollowInputArea) 다시 읽게 한다.
 */
export function useScrollReadout(scroller: HTMLElement | null, rows: Row[]): { readout: ScrollReadout; requestRead: () => void } {
  const [readout, setReadout] = useState<ScrollReadout>({ distance: 0, progress: 1, date: undefined })
  // 읽는 함수는 스크롤 요소가 생길 때 한 번 만들므로, 그 뒤에 바뀐 줄 목록은 ref 로 건넨다
  const rowsRef = useRef(rows)
  useEffect(() => {
    rowsRef.current = rows
  })
  const schedule = useRef<() => void>(() => {})

  useEffect(() => {
    if (!scroller) return
    let frame = 0
    const read = () => {
      frame = 0
      const unitPx = getUnitPx()
      const max = scroller.scrollHeight - scroller.clientHeight
      const distance = Math.max(0, max - scroller.scrollTop) / unitPx
      const progress = max > 0 ? scroller.scrollTop / max : 1
      // 상단바 바로 아래에 걸친 줄: Virtuoso 가 줄마다 data-index 를 단다. 상단바 아래 = 목록 맨 위 여백의 높이
      const spacer = scroller.querySelector<HTMLElement>('[data-room-top]')
      const coverBottom = scroller.getBoundingClientRect().top + (spacer?.offsetHeight ?? 0)
      let date: number | undefined
      for (const el of scroller.querySelectorAll<HTMLElement>('[data-index]')) {
        const row = rowsRef.current[Number(el.dataset.index)]
        if (!row) continue
        date = rowTime(row)
        if (el.getBoundingClientRect().bottom > coverBottom) break
      }
      setReadout({ distance, progress, date })
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    schedule.current = onScroll
    scroller.addEventListener('scroll', onScroll, { passive: true })
    read()
    return () => {
      scroller.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
      schedule.current = () => {}
    }
  }, [scroller])

  const requestRead = useCallback(() => schedule.current(), [])
  return { readout, requestRead }
}
