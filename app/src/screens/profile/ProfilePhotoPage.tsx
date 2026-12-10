import { useParams } from 'react-router'
/**
 * 프로필 사진 크게 보기(/profile/:personId/photo).
 * 담당: profile. 기준: video3 k100(f3956).
 * 2026-12-10 주소만 먼저 깔아 둔 자리 — 담당이 이 파일을 채운다(내보내는 이름 ProfilePhotoPage 은 router.tsx 가 쓰므로 바꾸지 않는다).
 */
export function ProfilePhotoPage() {
  const { personId } = useParams()
  return <div data-testid="placeholder-ProfilePhotoPage" data-param={personId} className="h-full bg-surface" />
}
