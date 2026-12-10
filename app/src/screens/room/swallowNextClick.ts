/**
 * 길게 누름이 걸린 뒤 손을 떼면, 브라우저가 손을 뗀 자리에 click 을 만들 수 있다(터치).
 * 그 사이 화면이 바뀌어 있으면(길게 누름 메뉴의 어둠막, 사람 고르기 시트) click 이 그 새 요소에 떨어져
 * 메뉴가 바로 닫히거나 손 밑의 줄이 골라진다.
 * - 검증 2026-12-10(RoomEditRow 보낼 사람 칩): Edge 의 터치 흉내로 0.8초 눌렀다 떼자 손 밑의 친구가 골라짐.
 * - 검수 2026-12-11(길게 누름 메뉴): 터치로 0.45~1.3초 눌렀다 떼면 click 이 어둠막(room-longpress-dim)에 떨어져 메뉴가 닫힘.
 *   마우스로는 재현되지 않는다(click 이 누른 요소와 뗀 요소의 공통 조상에 떨어짐).
 * 그래서 손을 뗀 바로 뒤의 click 하나는 어디에 떨어지든 창의 capture 단계에서 먹는다.
 * 시간 제한 300ms(정한 값): click 을 만들지 않는 기기(브라우저 자체의 길게 누름이 걸린 경우 등)에서
 * 사람이 다음에 일부러 누르는 것까지 먹지 않게.
 */
export const SWALLOW_CLICK_MS = 300

/** 지금부터 ms 안에 오는 click 하나를 먹는다. 돌려준 함수를 부르면 일찍 거둔다 */
export function swallowNextClick(ms: number = SWALLOW_CLICK_MS): () => void {
  let timer = 0
  const eat = (e: MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    done()
  }
  function done() {
    window.removeEventListener('click', eat, true)
    window.clearTimeout(timer)
  }
  window.addEventListener('click', eat, true)
  timer = window.setTimeout(done, ms)
  return done
}
