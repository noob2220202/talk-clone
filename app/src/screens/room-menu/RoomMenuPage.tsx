import { useParams } from 'react-router'
/**
 * 채팅방 서랍(/chat/:roomId/menu).
 * 담당: room. 기준: video3 k107~k109(f4238~4324); screenshots3 #17 #18.
 * 2026-12-10 주소만 먼저 깔아 둔 자리 — 담당이 이 파일을 채운다(내보내는 이름 RoomMenuPage 은 router.tsx 가 쓰므로 바꾸지 않는다).
 */
export function RoomMenuPage() {
  const { roomId } = useParams()
  return <div data-testid="placeholder-RoomMenuPage" data-param={roomId} className="h-full bg-surface" />
}
