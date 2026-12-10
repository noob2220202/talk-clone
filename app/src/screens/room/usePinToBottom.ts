import { useCallback, useEffect, useRef, type RefObject } from 'react'
import type { VirtuosoHandle } from 'react-virtuoso'

/** 맨 아래로 보는 남은 거리(px). react-virtuoso 의 atBottomThreshold 기본값과 같게 */
const AT_BOTTOM_PX = 4
/** 목록 높이가 바뀐 뒤 이만큼 안에 (사용자 입력 없이) 맨 아래에서 밀려나면 높이를 맞추는 중의 일로 보고 다시 붙인다 */
const SETTLE_MS = 300

/**
 * 끝까지 AT_BOTTOM_PX 안만 남았으면 끝에 붙인다.
 * Virtuoso 의 맨 아래 맞추기는 소수 높이 때문에 1 모자라게 멈추기도 한다(들어올 때마다 0 또는 1 — 검증 2026-12-10).
 * 그만큼만 남았을 때 끝까지 붙여 늘 같은 자리에 오게 한다. 더 먼 이동은 Virtuoso 에 맡긴다
 * (처음 자리를 맞추는 도중에 끝으로 끌어당기면 Virtuoso 가 앞의 자리로 되돌려 위쪽에 멈췄다)
 */
function nudgeToEnd(scroller: HTMLElement) {
  const fromEnd = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight
  if (fromEnd > 0.5 && fromEnd < AT_BOTTOM_PX) scroller.scrollTop = scroller.scrollHeight
}

/**
 * 맨 아래에 있는 동안은 칸 높이가 늦게 바뀌어도(글꼴을 늦게 받음·긴 글 접기·새 글) 맨 아래에 붙어 있게 한다(명세 2.5).
 * 맨 아래에 닿으면 붙고, 사용자가 위로 굴리면(또는 높이가 가만있을 때 코드가 다른 곳으로 옮기면) 떨어진다.
 *
 * 왜: react-virtuoso 의 처음 자리 맞추기(initialTopMostItemIndex)만으로는 느린 기기에서 줄 높이를 다 재기 전에 끝나,
 * 높이가 늘어난 뒤 위쪽이 보인 채 멈췄다(CPU 4배 느리게: 맨 아래에서 3298 위). 그래서 붙어 있는 동안 세 군데에서 다시 붙인다.
 * - 목록 전체 높이가 바뀐다는 알림(onTotalHeightChanged → Virtuoso 의 totalListHeightChanged)
 * - 스크롤 사건(keepPinned): 높이를 맞추는 중에 밀려났으면 다시 맨 아래로
 * - 줄을 담는 요소의 크기 변화(nudgeToEnd): 스크롤 사건 없이 1 모자라게 남는 경우
 */
export function usePinToBottom(
  scroller: HTMLElement | null,
  itemList: HTMLElement | null,
  virtuoso: RefObject<VirtuosoHandle | null>,
  byUser: () => boolean,
): { onTotalHeightChanged: () => void } {
  const pinned = useRef(true)
  const heightChangedAt = useRef(0)

  useEffect(() => {
    if (!scroller) return
    const keepPinned = () => {
      const fromEnd = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight
      if (fromEnd < AT_BOTTOM_PX) {
        pinned.current = true
        if (!byUser()) nudgeToEnd(scroller)
        return
      }
      if (!pinned.current) return
      if (!byUser() && performance.now() - heightChangedAt.current < SETTLE_MS) virtuoso.current?.scrollToIndex({ index: 'LAST', align: 'end' })
      else pinned.current = false
    }
    scroller.addEventListener('scroll', keepPinned, { passive: true })
    return () => scroller.removeEventListener('scroll', keepPinned)
  }, [scroller, virtuoso, byUser])

  // 붙어 있는 동안 목록 내용의 높이가 바뀌면(칸을 다시 잼·글꼴·새 글) 스크롤 사건 없이 1 모자라게 남을 수 있어 여기서도 붙인다
  useEffect(() => {
    if (!scroller || !itemList) return
    const content = new ResizeObserver(() => {
      if (pinned.current && !byUser()) nudgeToEnd(scroller)
    })
    content.observe(itemList)
    return () => content.disconnect()
  }, [scroller, itemList, byUser])

  // 목록 전체 높이가 바뀌면(칸을 새로 재거나 글꼴이 바뀜) 맨 아래에 붙어 있던 때는 다시 맨 아래로
  const onTotalHeightChanged = useCallback(() => {
    heightChangedAt.current = performance.now()
    if (pinned.current) virtuoso.current?.scrollToIndex({ index: 'LAST', align: 'end' })
  }, [virtuoso])

  return { onTotalHeightChanged }
}
