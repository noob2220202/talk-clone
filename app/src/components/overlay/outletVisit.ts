import { createContext, useContext } from 'react'

/*
 * OverlayOutlet 과 그 안의 주소 오버레이(위 시트) 사이의 알림 통로: "이 방문의 오버레이가 스스로 닫혔다".
 *
 * 왜: 같은 주소의 history 항목이 둘 쌓이면(예: 새 채팅을 빠르게 두 번 눌러 /chats/new 가 두 칸 — docs/audit/before-edit.json chats 의 '빠른 두 번 누름')
 * 시트의 ← 가 시트를 닫고 한 칸 돌아가도 주소는 여전히 /chats/new 다. OverlayOutlet 이 주소(pathname)만 보면 닫힌 시트를 그대로 붙잡아
 * 주소는 "시트 열림"인데 화면에는 시트가 없는 채로 멈춘다. 그래서 OverlayOutlet 은 같은 주소에서 history 항목이 바뀔 때
 * 이 방문의 오버레이가 이미 닫혔으면 새로 연다(OverlayOutlet.tsx useVisitKey). 닫혔는지는 오버레이만 알므로 이 통로로 알린다.
 * 열려 있는 동안 항목만 바뀌면(시스템 뒤로 가기로 같은 주소의 앞 항목으로 감, 대화상자의 BackDismiss 가 같은 주소를 쌓음) 그대로 둔다.
 *
 * 쓰는 곳: TopSheet 가 open=false 로 닫히는 움직임을 끝낸 뒤(onExited 바로 앞) 부른다. 다른 부품으로 주소 오버레이를 만들면 같은 때 부른다.
 * 주소를 되돌리기(navigate) 전에 불러야 한다. OverlayOutlet 은 "닫혔다는 알림이 와 있는 채로 항목이 바뀌는 것"을 보고 새로 열기 때문이다
 * (navigate 는 브라우저의 popstate 를 거쳐 나중에 반영되므로, 앞에서 부르면 늘 먼저 닿는다).
 * OverlayOutlet 밖에서 부르면 아무 일도 없다.
 */

/** OverlayOutlet 이 방문(Frozen)마다 넣어 주는 "닫혔음" 알림 함수. 방문 동안 바뀌지 않는다 */
export const OutletClosedContext = createContext<(() => void) | null>(null)

const noop = () => {}

/** 주소로 연 오버레이가 스스로 닫혔음(← → 닫힘 움직임이 끝남)을 OverlayOutlet 에 알리는 함수 */
export function useReportOutletClosed(): () => void {
  return useContext(OutletClosedContext) ?? noop
}
