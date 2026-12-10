import { Editable } from '@/components/edit/Editable'
import { EditTrigger } from '@/components/edit/EditTrigger'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { BackIcon, MenuIcon, SearchIcon } from '@/screens/room/icons'
import { APPBAR_H } from '@/screens/room/metrics'
import { OPEN_TEXT, type OpenRoom } from '@/screens/room-open/content'
import { ShareChevronIcon } from '@/screens/room-open/icons'
import { APPBAR } from '@/screens/room-open/metrics'
import type { OpenRoomTheme } from '@/screens/room-open/theme'

/** 아이콘 단추 상자(일반 방과 같다): 지름 76, 상단바 안 위 17.5, 뒤로는 왼쪽 14.5 */
const BUTTON = { size: 76, top: 17.5, backLeft: 14.5 }
/** 인원 수: 제목 끝 "…" 와 숫자 잉크 사이 약 11 → 글자 여백을 뺀 8(일반 방 RoomAppBar 와 같은 값, 같은 프레임 t119 에서 잼) */
const COUNT_GAP = 8

type Props = {
  room: OpenRoom
  theme: OpenRoomTheme
  onBack: () => void
  /** 편집 모드의 연필(방 시트) */
  onEditRoom: () => void
}

/**
 * 오픈채팅방 상단바(metrics APPBAR): 상태바 자리부터 157 까지 방 배경색 판. 뒤로 · 제목(+ 인원 수) · [공유하기 ∨] · 검색 · 메뉴.
 * 제목은 넘치면 "…"(video1 t119), "공유하기 ∨" 줄이 있으면 제목이 위로 올라간 두 줄(open-1).
 * 검색·메뉴·"공유하기"를 누른 뒤의 화면은 기준에 없다 → 눌림 표시만.
 * 편집: 제목 글자 3번 누름 = 편집 모드(EditTrigger, 일반 방과 같은 자리), 편집 모드에서 제목 줄 오른쪽 연필 = 방 시트.
 */
export function OpenRoomAppBar({ room, theme, onBack, onEditRoom }: Props) {
  const titleRight = 720 - APPBAR.titleRightEdge
  const twoLine = room.share
  const center = twoLine ? APPBAR.twoLineTitleCenter : APPBAR.titleCenter
  return (
    <header
      data-testid="room-open-appbar"
      className="absolute inset-x-0 top-0 z-20"
      style={{ paddingTop: 'var(--inset-top)', backgroundColor: theme.room.appBarBg, color: theme.appBarInk }}
    >
      <div className="relative" style={{ height: u(APPBAR_H) }}>
        <Pressable
          shape="circle"
          circleSize={BUTTON.size}
          aria-label={OPEN_TEXT.back}
          data-testid="room-open-back"
          onClick={onBack}
          className="absolute size-76"
          style={{ left: u(BUTTON.backLeft), top: u(BUTTON.top) }}
        >
          <BackIcon />
        </Pressable>
        <Editable mode="badge" label="오픈채팅방" testId="room-open-edit-pencil" onEdit={onEditRoom}>
          <div className="absolute inset-y-0" style={{ left: u(APPBAR.titleLeft), right: u(titleRight) }}>
            <h1
              className="absolute inset-x-0 flex min-w-0 whitespace-nowrap"
              style={{ top: u(center - APPBAR.titleLineH / 2), fontSize: u(APPBAR.titleFs), lineHeight: u(APPBAR.titleLineH) }}
            >
              <EditTrigger>
                <span data-testid="room-open-title" className="min-w-0 truncate font-bold">
                  {room.title}
                </span>
              </EditTrigger>
              {room.memberCount > 0 && (
                <span data-testid="room-open-member-count" className="shrink-0 font-medium" style={{ marginLeft: u(COUNT_GAP) }}>
                  {room.memberCount}
                </span>
              )}
            </h1>
            {twoLine && (
              <Pressable
                shape="rect"
                data-testid="room-open-share"
                className="absolute font-medium"
                style={{ top: u(APPBAR.subCenter - APPBAR.subLineH / 2), height: u(APPBAR.subLineH), fontSize: u(APPBAR.subFs) }}
              >
                {/* Pressable 은 자식을 글줄 안 상자로 감싼다 → 글과 꺾쇠를 한 줄로 묶는 상자를 따로 둔다 */}
                <span className="flex items-center" style={{ lineHeight: u(APPBAR.subLineH) }}>
                  {OPEN_TEXT.share}
                  <span style={{ marginLeft: u(APPBAR.subChevronGap) }}>
                    <ShareChevronIcon />
                  </span>
                </span>
              </Pressable>
            )}
          </div>
        </Editable>
        <Pressable
          shape="circle"
          circleSize={BUTTON.size}
          aria-label={OPEN_TEXT.search}
          data-testid="room-open-search"
          className="absolute size-76"
          style={{ left: u(APPBAR.searchCenter - BUTTON.size / 2), top: u(BUTTON.top) }}
        >
          <SearchIcon />
        </Pressable>
        <Pressable
          shape="circle"
          circleSize={BUTTON.size}
          aria-label={OPEN_TEXT.menu}
          data-testid="room-open-menu"
          className="absolute size-76"
          style={{ left: u(APPBAR.menuCenter - BUTTON.size / 2), top: u(BUTTON.top) }}
        >
          <MenuIcon />
        </Pressable>
      </div>
    </header>
  )
}
