import { createContext, useContext } from 'react'

/** TabScreen 의 본문 스크롤 요소를 아래로 내려 주는 통로. */
export const TabScrollerContext = createContext<HTMLElement | null>(null)

/**
 * 현재 탭 화면의 본문 스크롤 요소(data-scroll-root)를 돌려준다. 처음 한 번 그릴 때는 null 이다.
 * 긴 목록을 react-virtuoso 로 가상화할 때 customScrollParent 로 넘긴다(타입: HTMLElement).
 *   const scroller = useTabScroller()
 *   {scroller && <Virtuoso customScrollParent={scroller} … />}
 */
export function useTabScroller(): HTMLElement | null {
  return useContext(TabScrollerContext)
}

/** TabScreen 이 머리 영역을 지키며 본문을 옮기는 함수를 내려 주는 통로. TabScreen 밖에서는 그냥 scrollTop 을 바꾼다. */
export const TabScrollToContext = createContext<(scroller: HTMLElement, top: number) => void>((scroller, top) => {
  scroller.scrollTop = top
})

/**
 * 코드로 본문을 옮기는 함수를 돌려준다. 머리 영역(상단바·칩 줄)은 지금 숨은 만큼 그대로 둔다.
 * 왜: 탭 화면은 "위로 스크롤한 만큼 머리 영역이 다시 내려온다"(TabScreen 머리 주석). 사람이 끌 때는 맞지만,
 * 색인 막대로 위쪽 글자의 첫 줄로 옮길 때 그 규칙을 따르면 머리 영역이 내려와 그 글자의 첫 줄들을 가린다.
 * 기준 video1 t014~t017 은 색인을 아래에서 위로 끄는 내내 머리 영역이 숨은 채다(docs/requests/chrome.md 7).
 * 맨 위 가까이로 옮기면 머리 영역은 그 위치만큼만 숨는다(맨 위에서는 다 보임 — 숨은 양은 scrollTop 을 넘지 않는다).
 * 스크롤 막대는 사람이 스크롤한 것처럼 깨어난다(지금과 같음). 맨 위로 미끄러지는 움직임처럼 머리 영역이 따라 내려와야 하면
 * 이것을 쓰지 말고 scrollTop 을 바로 바꾼다(t018).
 *   const scrollTabTo = useTabScrollTo()
 *   scrollTabTo(scroller, target)
 */
export function useTabScrollTo(): (scroller: HTMLElement, top: number) => void {
  return useContext(TabScrollToContext)
}

/** TabScreen 의 "본문 위에 떠 있는 것" 자리(포털 대상)를 내려 주는 통로. */
export const TabOverlayRootContext = createContext<HTMLElement | null>(null)

/**
 * 탭 화면 위에 떠 있는 것(목록과 함께 스크롤되지 않는 것)을 포털로 그릴 자리를 돌려준다. 처음 한 번 그릴 때는 null 이다.
 * 자리의 기준 상자는 TabScreen 바탕(화면 맨 위 y 0 부터 하단 탭 위까지)이라 absolute 좌표를 화면 좌표(u) 그대로 쓴다.
 * 겹침 순서: 본문 < 스크롤 막대(z-5) ≤ 여기(z-5 를 주면 막대 위) < 머리 영역(z-10) < 상태바 밑 그라데이션(z-20).
 * 본문 바깥에서 바로 그릴 수 있으면 TabScreen 의 overlay 속성을 쓴다. 본문 깊은 곳(목록 ref 가 필요한 부품 등)에서만 이것을 쓴다.
 *   const root = useTabOverlayRoot()
 *   return root && createPortal(<div className="absolute top-316 left-671 z-5">…</div>, root)
 */
export function useTabOverlayRoot(): HTMLElement | null {
  return useContext(TabOverlayRootContext)
}
