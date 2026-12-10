import { useParams } from 'react-router'
/**
 * 프로필 화면(/profile/:personId). personId 가 "me" 면 내 프로필, 아니면 친구 id.
 * 담당: profile. 기준: video3 k017·k020(내 프로필), k028·k030(친구 프로필 기본), k092~k102(배경·게시물 있는 친구 프로필); screenshots3 #04 #19 #20.
 * 2026-12-10 주소만 먼저 깔아 둔 자리 — 담당이 이 파일을 채운다(내보내는 이름 ProfilePage 은 router.tsx 가 쓰므로 바꾸지 않는다).
 */
export function ProfilePage() {
  const { personId } = useParams()
  return <div data-testid="placeholder-ProfilePage" data-param={personId} className="h-full bg-surface" />
}
