import { useParams } from 'react-router'
/**
 * 오픈채팅방(/open/:openId). 지금 탭 목록에서 연다.
 * 담당: now. 기준: video1 t116~t123(docs/spec/room-open.md).
 * 2026-12-10 주소만 먼저 깔아 둔 자리 — 담당이 이 파일을 채운다(내보내는 이름 OpenRoomPage 은 router.tsx 가 쓰므로 바꾸지 않는다).
 */
export function OpenRoomPage() {
  const { openId } = useParams()
  return <div data-testid="placeholder-OpenRoomPage" data-param={openId} className="h-full bg-surface" />
}
