import { useParams } from 'react-router'
import { ProfileView } from '@/screens/profile/ProfileView'

/**
 * 게시물 모아 보기(/profile/:personId/posts).
 * 담당: profile. 기준: video3 k095~k097; screenshots3 #21.
 * 영상에서 이 꼴은 다른 화면이 아니라 같은 프로필을 끝까지 올린 모습이다(f3680~3768 한 번의 스크롤, 머리줄이 접힌 꼴로 바뀜).
 * 그래서 같은 프로필 화면을 맨 아래까지 내린 채로 연다. 내보내는 이름 ProfilePostsPage 은 router.tsx 가 쓰므로 바꾸지 않는다.
 */
export function ProfilePostsPage() {
  const { personId } = useParams()
  return <ProfileView personId={personId} startAt="bottom" />
}
