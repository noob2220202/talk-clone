import { useEffect, useRef, type RefObject } from 'react'

/** 맨 아래로 보는 남은 거리(px). usePinToBottom 의 AT_BOTTOM_PX(= react-virtuoso atBottomThreshold 기본값)와 같다 */
const AT_BOTTOM_PX = 4

/**
 * 키보드가 오르내리거나 아래 시스템 여백(제스처 바)이 바뀌면 그만큼 스크롤 위치를 옮겨, 내용이 입력줄 윗변과 함께 움직이게 한다
 * (명세 1.6: 키보드 672 가 오르며 제스처 바 28 이 사라지면 입력줄과 내용이 모두 644 오른다. 맨 아래를 보고 있든 중간을 보고 있든 같다).
 *
 * 왜: 브라우저는 스크롤 요소가 줄어도 scrollTop 을 그대로 두므로 내용의 위쪽이 고정되고 아래쪽이 입력줄 밑으로 가려진다.
 * 입력줄 윗변 = 목록 높이 − 입력줄 영역(areaRef: 입력줄 영역과 같은 높이의 보이지 않는 상자)이므로 둘의 변화를 함께 잰다.
 * 키보드를 닫을 때는 브라우저가 scrollTop 을 먼저 줄여 두었을 수 있어, 마지막 스크롤 때 기억해 둔 값에서 계산한다.
 * onMoved: 옮긴 뒤 부른다(스크롤 사건이 없어도 남은 거리·막대 자리를 다시 읽게).
 *
 * 맨 아래를 보고 있었으면 옮긴 뒤에도 맨 아래에 둔다(계산 대신 끝으로).
 * 왜: 편집 모드를 끄면 입력줄 위 편집 줄(RoomEditRow)과 목록 끝 여백(꼬리말)이 함께 줄어든다. 맨 아래였다면 브라우저가 줄어든 끝에 맞춰
 * scrollTop 을 먼저 줄이고, 그 스크롤 사건이 이 관찰보다 먼저 오면 기억한 값이 이미 줄어든 값이라 한 번 더 빼서 마지막 줄이
 * 입력줄 밑으로 120 가려졌다(검증 2026-12-10, 사진을 보낸 뒤 편집 모드 끄기). 키보드처럼 맨 아래에서의 계산 결과가 원래 끝인 경우는 같은 값이다.
 */
export function useFollowInputArea(scroller: HTMLElement | null, areaRef: RefObject<HTMLElement | null>, onMoved: () => void) {
  // 관찰은 스크롤 요소가 생길 때 한 번 시작하므로, 그 뒤에 바뀐 onMoved 는 ref 로 건넨다
  const onMovedRef = useRef(onMoved)
  useEffect(() => {
    onMovedRef.current = onMoved
  })

  useEffect(() => {
    if (!scroller) return
    const areaOf = () => areaRef.current?.getBoundingClientRect().height ?? 0
    let height = scroller.clientHeight
    let area = areaOf()
    let top = scroller.scrollTop
    const atEnd = () => scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < AT_BOTTOM_PX
    let atBottom = atEnd()
    const remember = () => {
      top = scroller.scrollTop
      atBottom = atEnd()
    }
    const resize = new ResizeObserver(() => {
      const nextHeight = scroller.clientHeight
      const nextArea = areaOf()
      if (nextHeight === height && nextArea === area) return
      scroller.scrollTop = atBottom ? scroller.scrollHeight : top + (height - nextHeight) + (nextArea - area)
      height = nextHeight
      area = nextArea
      top = scroller.scrollTop
      atBottom = atEnd()
      onMovedRef.current()
    })
    resize.observe(scroller)
    if (areaRef.current) resize.observe(areaRef.current)
    scroller.addEventListener('scroll', remember, { passive: true })
    return () => {
      resize.disconnect()
      scroller.removeEventListener('scroll', remember)
    }
  }, [scroller, areaRef])
}
