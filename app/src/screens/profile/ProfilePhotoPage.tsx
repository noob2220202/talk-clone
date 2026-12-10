import { useParams } from 'react-router'
import { useGoBack } from '@/app/navigation'
import { placeholderFill } from '@/components/ui/avatarFill'
import { useImageSrc } from '@/data/images'
import { u } from '@/lib/u'
import { LineBackIcon } from '@/screens/profile/icons'
import { cy } from '@/screens/profile/layout'
import { isMeParam, useProfilePerson } from '@/screens/profile/profileData'

/**
 * 프로필 사진 크게 보기(/profile/:personId/photo).
 * 담당: profile. 기준: video3 k100(f3950~3965 정지). 내보내는 이름 ProfilePhotoPage 은 router.tsx 가 쓰므로 바꾸지 않는다.
 *   검은 바탕, 사진은 화면 폭 정사각(720x720)으로 화면 세로 가운데(f3955 y 440..1160 = 1600 의 가운데 800).
 *   ←: 흰 선(잉크 x 47..82, y 89..122) + 옅은 테두리 원(지름 67, 가운데 64.5·104.5, 흰색 ≈18% — f3955 #303231).
 * 기준 영상의 사진은 사람의 것이라 옮기지 않는다 — 데이터의 프로필 사진을 그린다. 사진 대신 그린 빈 자리(placeholder)면 같은 색의
 * 720x720 빈 자리, 기본 그림인 사람이면 검은 바탕과 ← 만(그 모습은 기준에 없다).
 * 사진 아래 단추·글(있다면)은 영상에 보이지 않았다 → 그리지 않는다.
 */
export function ProfilePhotoPage() {
  const { personId } = useParams()
  const person = useProfilePerson(personId)
  const goBack = useGoBack(`/profile/${isMeParam(personId) ? 'me' : (personId ?? 'me')}`)
  const avatar = person?.avatar
  const src = useImageSrc(avatar?.kind === 'image' ? avatar.src : undefined)
  // 사진 대신 그린 빈 자리: 프로필 그림(Avatar)의 placeholder 와 같은 색(공용 placeholderFill — docs/requests/video3-profile.md 3)
  const fill = avatar?.kind === 'placeholder' ? placeholderFill(avatar.hue) : undefined
  return (
    <div className="relative h-full overflow-hidden bg-black" data-testid="profile-photo-page" data-has-photo={src || fill ? 'true' : 'false'}>
      {src && (
        <img src={src} alt="" draggable={false} className="absolute inset-x-0 top-1/2 w-full -translate-y-1/2 object-cover" style={{ height: u(720) }} />
      )}
      {fill && <div className="absolute inset-x-0 top-1/2 -translate-y-1/2" style={{ height: u(720), backgroundColor: fill }} data-testid="profile-photo-placeholder" />}
      <div className="absolute inset-x-0 top-0" style={{ paddingTop: 'var(--inset-top)' }}>
        <div className="relative">
          <div className="absolute size-67 rounded-full" style={{ left: u(31), top: u(cy(71)), border: `${u(1.5)} solid rgba(255,255,255,0.18)` }} aria-hidden="true" />
          <button type="button" aria-label="뒤로" onClick={goBack} data-testid="profile-photo-back" className="absolute size-64 text-white" style={{ left: u(31.5), top: u(cy(73)) }}>
            <LineBackIcon />
          </button>
        </div>
      </div>
    </div>
  )
}
