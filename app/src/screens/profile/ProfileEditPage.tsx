import { useLayoutEffect } from 'react'
import { Editable } from '@/components/edit/Editable'
import { openMyProfileSheet } from '@/components/edit/editMenuActions'
import { Avatar } from '@/components/ui/Avatar'
import { useGoBack } from '@/app/navigation'
import { u } from '@/lib/u'
import { EditToolbar } from '@/screens/profile/EditToolbar'
import { noteProfileEditOpened } from '@/screens/profile/noticeBand'
import { CameraBadge, FilledCameraIcon, PencilIcon, TrashIcon } from '@/screens/profile/editIcons'
import { LineBackIcon } from '@/screens/profile/icons'
import { boxTop, cy, PROFILE_GRAY } from '@/screens/profile/layout'
import { useProfilePerson, type ProfilePerson } from '@/screens/profile/profileData'
import { openBackgroundSheet } from '@/screens/profile/profileSheets'
import { useProfileTheme } from '@/screens/profile/themeColor'

/**
 * 내 프로필 편집(/profile/me/edit). 담당: profile. 기준: video3 k019(f0782~0819); screenshots3 #05.
 * 내보내는 이름 ProfileEditPage 은 router.tsx 가 쓰므로 바꾸지 않는다.
 *   머리줄: ← · "프로필 편집"(30.5u 굵기 400, 왼쪽 107, 줄 가운데 106.2) · 휴지통(흰색 50%) · "완료"(27u 굵기 400, 잉크 636..683)
 *     (굵기는 textfit 진하기로 맞춤: 제목 기준 0.33 · 캡처 0.32, 완료 0.36 · 0.35)
 *   사진 120(30, 650) + 카메라 표시 / 이름 46u 굵기 700(잉크 792..834) + 연필 / 밑줄 848..849
 *   상태 메시지(없으면 "상태메시지를 입력해 주세요." 25u, 줄 가운데 886.5) + 연필 / 밑줄 922..923
 *   "배경 편집" 알약 x 269..451, y 954..1021(검정 30%) + 빨간 점 / 아래 1050.. 3칸 판(흰색 15.5%) + 아래로 어두워짐 + 도구 6개
 * ← 와 "완료" 는 내 프로필로 돌아간다(k019→k020). 다른 단추(휴지통·연필·카메라·배경 편집·도구)의 결과 화면은 기준에 없다 → 아무 일 없음.
 * 그래서 그 단추들의 읽기 이름은 기능이 아니라 모양·자리 이름이다(휴지통, 프로필 사진, 이름, 상태메시지).
 * 편집 모드에서는 사진·이름·상태 메시지(공용 "내 프로필" 시트)와 배경(배경 시트)을 고칠 수 있다.
 */
export function ProfileEditPage() {
  const person = useProfilePerson('me')
  const goBack = useGoBack('/profile/me')
  // 떠 있는 동안·닫힐 때를 알린다: 이어서 그려지는 내 프로필은 아래 띠를 다시 띄우지 않는다(k020, noticeBand.ts)
  useLayoutEffect(() => noteProfileEditOpened(), [])
  return (
    <div className="relative h-full overflow-hidden" style={{ backgroundColor: PROFILE_GRAY }} data-testid="profile-edit-page">
      {person && <EditBody person={person} />}
      <div className="absolute inset-x-0 top-0" style={{ paddingTop: 'var(--inset-top)' }}>
        <div className="relative h-108 text-white">
          <button type="button" aria-label="뒤로" onClick={goBack} data-testid="profile-edit-back" className="absolute size-64" style={{ left: u(20), top: u(cy(72)) }}>
            <LineBackIcon />
          </button>
          <h1 className="absolute fs-30.5 leading-40 font-normal" style={{ left: u(107), top: u(cy(106.2) - 20) }}>
            프로필 편집
          </h1>
          <button type="button" aria-label="휴지통" className="absolute text-white/50" style={{ left: u(562), top: u(cy(84)) }}>
            <TrashIcon />
          </button>
          <button
            type="button"
            onClick={goBack}
            data-testid="profile-edit-done"
            className="absolute fs-27 leading-40 font-normal"
            style={{ left: u(635), top: u(cy(106.5) - 20) }}
          >
            완료
          </button>
        </div>
      </div>
    </div>
  )
}

function EditBody({ person }: { person: ProfilePerson }) {
  const theme = useProfileTheme(person.id, person.background)
  const editMe = () => {
    if (person.me) openMyProfileSheet(person.me)
  }
  const status = person.statusMessage?.trim()
  return (
    <div className="absolute inset-0" style={{ backgroundColor: theme.color }}>
      {theme.backgroundUrl && (
        // 배경 그림이 있을 때의 편집 화면은 기준에 없다 — 프로필과 같은 자리·같은 옅어짐으로 둔다(미확인)
        <div className="absolute inset-x-0 top-0" style={{ height: `calc(var(--inset-top) + ${u(cy(boxTop(2) - 24))})` }}>
          <img src={theme.backgroundUrl} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0" style={{ backgroundImage: `linear-gradient(to bottom, transparent calc(100% - ${u(150)}), ${theme.color} 100%)` }} />
        </div>
      )}
      {/* 내용 좌표의 0 = 상태 표시줄 아래(absolute 자식은 padding 을 무시하므로 top 으로 띄운다) */}
      <div className="absolute inset-x-0 bottom-0" style={{ top: 'var(--inset-top)' }}>
        <Editable onEdit={editMe}>
          <button type="button" aria-label="프로필 사진" data-testid="profile-edit-avatar" className="absolute size-120" style={{ left: u(30), top: u(cy(650)) }}>
            <Avatar spec={person.avatar} size={120} />
          </button>
        </Editable>
        <div className="pointer-events-none absolute" style={{ left: u(106), top: u(cy(727)) }}>
          <CameraBadge />
        </div>
        <Editable onEdit={editMe}>
          <button type="button" aria-label="이름" data-testid="profile-edit-name" className="absolute text-left text-white" style={{ left: u(30), top: u(cy(781)), width: u(654), height: u(64) }}>
            <span className="absolute truncate fs-46 leading-55 font-bold" style={{ left: 0, top: u(815.1 - 781 - 27.5), maxWidth: u(600) }}>
              {person.name}
            </span>
            <span className="absolute text-white/50" style={{ left: u(622), top: u(801 - 781) }}>
              <PencilIcon y={803} />
            </span>
          </button>
        </Editable>
        <div className="absolute h-2 bg-white/20" style={{ left: u(30), top: u(cy(848)), width: u(654) }} aria-hidden="true" />
        <Editable onEdit={editMe}>
          <button type="button" aria-label="상태메시지" data-testid="profile-edit-status" className="absolute text-left text-white" style={{ left: u(30), top: u(cy(862)), width: u(654), height: u(48) }}>
            <span className="absolute truncate fs-25 leading-36 font-normal" style={{ left: 0, top: u(886.5 - 862 - 18), maxWidth: u(600) }}>
              {status || '상태메시지를 입력해 주세요.'}
            </span>
            <span className="absolute text-white/50" style={{ left: u(622), top: u(873 - 862) }}>
              <PencilIcon y={875} />
            </span>
          </button>
        </Editable>
        <div className="absolute h-2 bg-white/20" style={{ left: u(30), top: u(cy(922)), width: u(654) }} aria-hidden="true" />
        <Editable onEdit={() => openBackgroundSheet(person, theme)}>
          <button
            type="button"
            data-testid="profile-edit-background"
            className="absolute flex h-68 items-center rounded-full bg-black/30 text-white"
            style={{ left: u(269), top: u(cy(954)), width: u(183) }}
          >
            <span className="absolute" style={{ left: u(292 - 269), top: u(974 - 954) }}>
              <FilledCameraIcon />
            </span>
            <span className="absolute fs-25 leading-36 font-normal whitespace-nowrap" style={{ left: u(331 - 269), top: u(988.5 - 954 - 18) }}>
              배경 편집
            </span>
          </button>
        </Editable>
        <span className="absolute size-8 rounded-full bg-[#fa632e]" style={{ left: u(451.5), top: u(cy(953.5)) }} aria-hidden="true" />
      </div>
      <EditToolbar />
    </div>
  )
}
