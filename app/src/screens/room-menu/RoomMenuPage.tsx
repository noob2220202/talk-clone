import { useState } from 'react'
import { useParams } from 'react-router'
import { getFlag } from '@/app/flags'
import { useGoBack, useNavigateOnce } from '@/app/navigation'
import { useEditMode } from '@/components/edit/editMode'
import { openMyProfileSheet } from '@/components/edit/editMenuActions'
import { Editable } from '@/components/edit/Editable'
import { openRoomSheet } from '@/components/edit/sheets/roomSheet'
import { Avatar } from '@/components/ui/Avatar'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { useFriendSheetOpener } from '@/screens/friends/friendSheets'
import { ROOM_MENU_LABEL } from '@/screens/room-menu/content'
import { BellIcon, GearIcon, StarIcon } from '@/screens/room-menu/icons'
import { LeaveCard, MediaCard, MembersCard, ToolCards } from '@/screens/room-menu/MenuCards'
import { CARD_TOP, END_GAP, GRADIENT, HEADER_BUTTON, HEADER_H, HEADER_LINE, PAGE_BG, PROFILE } from '@/screens/room-menu/metrics'
import { useRoomMenuData, type MenuPerson } from '@/screens/room-menu/useRoomMenuData'
import { BackIcon } from '@/screens/room/icons'

/** 상태바 아래 머리줄이 끝나는 화면 y(157)를 상태바 높이와 함께 */
const BELOW_HEADER = `calc(var(--inset-top) + ${u(HEADER_H)})`
/** 화면 y(기준 상태바 48 포함)를 지금 상태바 높이에 맞춘 CSS 값으로 */
const screenY = (y: number) => `calc(var(--inset-top) + ${u(y - 48)})`
/** 내용 바탕: 215 까지 흰색 → 335 에서 #f5f5f5(metrics GRADIENT). 내용과 함께 스크롤된다 */
const CONTENT_BG = `linear-gradient(#ffffff ${screenY(GRADIENT.from)}, ${PAGE_BG} ${screenY(GRADIENT.to)})`
const ICONS = [
  { key: 'alarm', label: ROOM_MENU_LABEL.alarm, Icon: BellIcon },
  { key: 'favorite', label: ROOM_MENU_LABEL.favorite, Icon: StarIcon },
  { key: 'settings', label: ROOM_MENU_LABEL.settings, Icon: GearIcon },
] as const

/**
 * 채팅방 서랍(/chat/:roomId/menu). 근거 screenshots3 #17(맨 위) · #18(끝), video3 k106→k107(열림) · k109→k110(닫힘).
 * 머리줄(← · 알림 · 즐겨찾기 · 설정) 아래로 방 프로필과 카드 다섯 장이 스크롤된다. 스크롤하면 머리줄 아래에 선이 생긴다(#18).
 * 항목을 눌렀을 때의 화면은 기준에 없다 → ← 만 동작하고 나머지는 눌러도 아무 일이 없다(머리줄 아이콘은 눌림 원만).
 * 편집 모드: 누른 곳에 보이는 값을 고치는 시트를 연다(고친 값이 서랍과 채팅방 상단바에 똑같이 보이게 — 검수 2026-12-11).
 *   - 프로필(방 이름·그림 = 상단바 제목과 같은 값) → 방 시트
 *   - 대화상대 줄: 친구면 친구 시트(이름·사진을 고치면 1:1 방 이름·그림도 따라감 — updateFriend), 친구가 아니면 방 시트(참여자)
 *   - 내 줄 → 내 프로필 시트. 사진 줄은 방의 그림 메시지라 채팅방에서 고친다.
 * 방이 없거나 읽는 중이면 머리줄만 그린다(빈 계정 — 서랍의 빈 모습은 기준에 없다).
 */
export function RoomMenuPage() {
  const { roomId } = useParams()
  const { room, me, profile, others, photos } = useRoomMenuData(roomId)
  const onBack = useGoBack(roomId ? `/chat/${roomId}` : '/chats')
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigateOnce()
  const editMode = useEditMode()
  // 대화상대 줄 → 그 친구의 프로필(채팅방에서 연 꼴: 통화 · 페이스톡). 친구가 아닌 사람은 프로필 화면이 없다 → 아무 일 없음
  const openOther = (p: MenuPerson) => {
    if (p.friend) navigate(`/profile/${p.friend.id}?from=room`)
  }
  // 사진 칸이 아직 불러와지지 않은 순간(video3 f4228~f4231). 검사용 플래그로만 보인다
  const photosLoading = getFlag('roomMenuPhotosLoading', false)
  const editRoom = () => {
    if (room) openRoomSheet(room.id)
  }
  // 친구 시트의 "1:1 채팅" = 그 친구와의 1:1 방으로(friends 의 여는 함수 그대로)
  const openFriend = useFriendSheetOpener()
  const editOther = (p: MenuPerson) => {
    if (p.friend) openFriend(p.friend)
    else editRoom()
  }

  return (
    <div data-testid="room-menu-page" data-param={roomId} className="relative h-full overflow-hidden" style={{ backgroundColor: PAGE_BG }}>
      <div
        data-scroll-root=""
        data-testid="room-menu-scroll"
        className="absolute inset-0 overflow-x-hidden overflow-y-auto"
        onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}
      >
        <div style={{ paddingTop: BELOW_HEADER, paddingBottom: `calc(${u(END_GAP)} + var(--inset-bottom))`, background: CONTENT_BG }}>
          {room && profile && (
            <>
              <Editable label="채팅방" onEdit={editRoom}>
                {/* 프로필 자리: 157..457(첫 카드 위) */}
                <div data-testid="room-menu-profile" className="relative" style={{ height: u(CARD_TOP[0] - 48 - HEADER_H) }}>
                  <div className="absolute" style={{ left: u(PROFILE.avatar.left), top: u(PROFILE.avatar.top - 48 - HEADER_H) }}>
                    <Avatar spec={profile.avatar} size={PROFILE.avatar.size} testId="room-menu-avatar" />
                  </div>
                  <p
                    data-testid="room-menu-name"
                    className="absolute inset-x-24 truncate text-center font-bold text-[#191919]"
                    style={{ top: u(PROFILE.name.center - PROFILE.name.lineH / 2 - 48 - HEADER_H), fontSize: u(PROFILE.name.fs), lineHeight: u(PROFILE.name.lineH) }}
                  >
                    {profile.name}
                  </p>
                </div>
              </Editable>
              <MediaCard photos={photos} loading={photosLoading} />
              <ToolCards />
              <MembersCard me={me} others={others} onEditMe={() => me && openMyProfileSheet(me)} onEditOther={editOther} onOpenOther={editMode ? undefined : openOther} />
              <LeaveCard />
            </>
          )}
        </div>
      </div>
      <header data-testid="room-menu-header" className="absolute inset-x-0 top-0 z-10 bg-[#ffffff]" style={{ paddingTop: 'var(--inset-top)' }}>
        <div className="relative" style={{ height: u(HEADER_H) }}>
          {/* ←: 채팅방 상단바와 같은 자리·모양(#17 잉크 35..69 × 88..120 = 방 상단바 36..69 × 88..120) */}
          <Pressable
            shape="circle"
            circleSize={HEADER_BUTTON.size}
            aria-label={ROOM_MENU_LABEL.back}
            data-testid="room-menu-back"
            onClick={onBack}
            className="absolute top-17.5 left-14.5 size-76 text-[#191919]"
          >
            <BackIcon />
          </Pressable>
          {ICONS.map(({ key, label, Icon }, i) => {
            const left = HEADER_BUTTON.centers[i] - HEADER_BUTTON.size / 2
            return (
              <Pressable
                key={key}
                shape="circle"
                circleSize={HEADER_BUTTON.size}
                aria-label={label}
                data-testid={`room-menu-${key}`}
                className="absolute size-76"
                style={{ left: u(left), top: u(HEADER_BUTTON.top) }}
              >
                {/* Pressable 은 내용을 버튼 가운데의 0 크기 상자에 담는다 → 기준점 = 버튼 가운데 */}
                <Icon origin={[HEADER_BUTTON.centers[i], 48 + HEADER_BUTTON.top + HEADER_BUTTON.size / 2]} />
              </Pressable>
            )
          })}
        </div>
        {scrolled && <div data-testid="room-menu-header-line" aria-hidden className="absolute inset-x-0 top-full h-1" style={{ backgroundColor: HEADER_LINE }} />}
      </header>
    </div>
  )
}
