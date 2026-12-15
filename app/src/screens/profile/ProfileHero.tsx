import { useState } from 'react'
import { Editable } from '@/components/edit/Editable'
import { Avatar } from '@/components/ui/Avatar'
import { u } from '@/lib/u'
import { ActionBox } from '@/screens/profile/ActionBox'
import { CallSheet } from '@/screens/profile/CallSheet'
import { boxTop, cy, GRID_TOP, heroPlaces } from '@/screens/profile/layout'
import { callLabel, hasStatus, type ProfilePerson } from '@/screens/profile/profileData'

/*
 * 프로필 윗부분(격자 윗변 1047.5 까지): 배경 그림, 사진, 이름, 상태 메시지, 단추 상자.
 * 배경 그림(#20): 화면 맨 위(상태 표시줄 밑)부터 깔리고, 상자 윗변 −174(#20 740)부터 −24(890)까지 바탕 색으로 옅어진다
 * (#20 줄마다 무늬 표준편차 ≈50 → 0). 그림이 어떤 비율로 잘리는지는 기준에서 알 수 없다 → 가운데 기준 꽉 채움(정한 것).
 * 기준의 배경·사진은 사람의 것이라 옮기지 않는다: 데이터(Me/Friend.background, avatar)에 있는 그림만 그린다.
 */

type ProfileHeroProps = {
  person: ProfilePerson
  backgroundUrl?: string
  themeColor: string
  onAvatar: () => void
  onEditPerson: () => void
  onEditBackground: () => void
}

export function ProfileHero({ person, backgroundUrl, themeColor, onAvatar, onEditPerson, onEditBackground }: ProfileHeroProps) {
  // 통화하기 시트(영상 5, CallSheet.tsx)
  const [callOpen, setCallOpen] = useState(false)
  const rows = person.kind === 'me' ? 2 : 1
  const status = hasStatus(person)
  const place = heroPlaces(rows, status)
  const top = boxTop(rows)
  const fadeEnd = top - 24
  return (
    <div className="relative" style={{ height: u(cy(GRID_TOP)) }}>
      <Editable onEdit={onEditBackground}>
        <div
          className="absolute inset-x-0"
          style={{ top: 'calc(var(--inset-top) * -1)', height: `calc(var(--inset-top) + ${u(cy(fadeEnd))})` }}
          data-testid="profile-background"
        >
          {backgroundUrl && (
            <>
              <img src={backgroundUrl} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
              <div
                className="absolute inset-0"
                style={{ backgroundImage: `linear-gradient(to bottom, transparent calc(100% - ${u(150)}), ${themeColor} 100%)` }}
              />
            </>
          )}
        </div>
      </Editable>
      <Editable onEdit={onEditPerson}>
        <button
          type="button"
          aria-label="프로필 사진"
          onClick={onAvatar}
          data-testid="profile-avatar"
          className="absolute size-120"
          style={{ left: u(30), top: u(cy(place.avatarTop)) }}
        >
          <Avatar spec={person.avatar} size={120} />
        </button>
      </Editable>
      <Editable onEdit={onEditPerson}>
        {/* 이름: 46u 굵기 700 흰색, 잉크 왼쪽 31(#19) */}
        <p
          className="absolute truncate fs-46 leading-55 font-bold text-white"
          style={{ left: u(30), top: u(cy(place.nameCenter) - 27.5), maxWidth: u(660) }}
          data-testid="profile-name"
        >
          {person.name}
        </p>
      </Editable>
      {status && (
        <Editable onEdit={onEditPerson}>
          <p
            className="absolute truncate fs-25 leading-36 text-white"
            style={{ left: u(30), top: u(cy(place.statusCenter) - 18), maxWidth: u(660) }}
            data-testid="profile-status"
          >
            {person.statusMessage}
          </p>
        </Editable>
      )}
      <ActionBox kind={person.kind} call={callLabel(person)} top={cy(top)} onCall={() => setCallOpen(true)} />
      {person.kind === 'friend' && <CallSheet open={callOpen} onClose={() => setCallOpen(false)} phone={person.phone} />}
    </div>
  )
}
