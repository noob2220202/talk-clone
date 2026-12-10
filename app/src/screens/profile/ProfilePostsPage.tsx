import { useParams } from 'react-router'
/**
 * 게시물 모아 보기(/profile/:personId/posts).
 * 담당: profile. 기준: video3 k095~k097; screenshots3 #21.
 * 2026-12-10 주소만 먼저 깔아 둔 자리 — 담당이 이 파일을 채운다(내보내는 이름 ProfilePostsPage 은 router.tsx 가 쓰므로 바꾸지 않는다).
 */
export function ProfilePostsPage() {
  const { personId } = useParams()
  return <div data-testid="placeholder-ProfilePostsPage" data-param={personId} className="h-full bg-surface" />
}
