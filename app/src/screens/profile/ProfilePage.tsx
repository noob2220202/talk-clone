import { useParams } from 'react-router'
import { ProfileView } from '@/screens/profile/ProfileView'

/**
 * 프로필 화면(/profile/:personId). personId 가 "me" 면 내 프로필, 아니면 친구 id(모르는 id 면 회색 바탕에 ← 만).
 * 담당: profile. 기준: video3 k017·k020(내 프로필), k028·k030(친구 프로필 기본), k092~k102(배경·게시물 있는 친구 프로필); screenshots3 #04 #19 #20.
 * 화면 모양은 데이터가 정한다(배경 그림·상태 메시지·게시물이 있는지) — ProfileView.
 * 내보내는 이름 ProfilePage 은 router.tsx 가 쓰므로 바꾸지 않는다.
 */
export function ProfilePage() {
  const { personId } = useParams()
  return <ProfileView personId={personId} />
}
