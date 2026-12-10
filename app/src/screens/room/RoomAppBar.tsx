import { Editable } from '@/components/edit/Editable'
import { EditTrigger } from '@/components/edit/EditTrigger'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { ROOM_LABEL } from '@/screens/room/content'
import { BackIcon, CallIcon, MenuIcon, SearchIcon } from '@/screens/room/icons'
import { APPBAR_H } from '@/screens/room/metrics'
import type { RoomTheme } from '@/screens/room/theme'

/**
 * 오른쪽 아이콘 버튼(가운데 x, 1.1): 검색 512.5 · 통화 588 · 메뉴 664 (간격 75.5~76).
 * 메뉴(☰)는 채팅방 서랍을 연다(video3 k106 → k107). 검색·통화는 결과 자료가 없다 → 눌림 표시만.
 */
const ACTIONS = [
  { key: 'search', label: ROOM_LABEL.search, testId: 'room-search', center: 512.5, icon: <SearchIcon /> },
  { key: 'call', label: ROOM_LABEL.call, testId: 'room-call', center: 588, icon: <CallIcon /> },
  { key: 'menu', label: ROOM_LABEL.menu, testId: 'room-menu', center: 664, icon: <MenuIcon /> },
]
/** 버튼 상자(눌림 원 지름 76)의 위: 화면 65.5 → 상단바 안 17.5. 뒤로 버튼은 왼쪽 14.5 (1.1 끝: 눌린 원 14.5..91 × 66..141) */
const BUTTON = { size: 76, top: 17.5, backLeft: 14.5 }
/** 제목: 잉크 시작 108(글자 왼쪽 여백 약 2) · 크기 31 / 700 · 줄중심 104.8 → 상단바 안 56.8. 오른쪽 끝은 검색 버튼 상자 왼쪽 − 10 */
const TITLE = { left: 106, fs: 31, lineH: 40, center: 56.8, gapToActions: 10 }
/** 인원 수: 제목 끝 "…" 와 숫자 잉크 사이 약 11 → 글자 여백을 뺀 8 (video1 t119 오픈채팅방 상단바 "… 1") */
const COUNT_GAP = 8

type RoomAppBarProps = {
  title: string
  /** 제목 옆 인원 수(여럿 방). 1:1 방에는 없다 */
  memberCount?: number
  theme: RoomTheme
  onBack: () => void
  /** 편집 모드의 연필 단추를 누르면(방 시트). 평소에는 연필이 없다 */
  onEditRoom: () => void
  /** ☰ 을 누르면(서랍 열기) */
  onMenu: () => void
}

/**
 * 채팅방 상단바(1.1): 상태바 자리부터 157 까지 방 배경색으로 칠한 불투명 판. 메시지가 그 밑을 지나가면 잘린다.
 * 제목이 길면 제목만 말줄임(…)하고 인원 수는 그 뒤에 그대로 보인다(video1 t119 의 꼴. 일반 방 영상의 방은 모두 1:1 이라 인원 수가 없다).
 *
 * 편집(docs/EDITING.md 1절 "트리거", 4절 room):
 * - 방 이름 글자를 빠르게 3번 누르면 편집 모드가 켜지고 꺼진다(EditTrigger — 감싸는 요소 없이 누름 처리만 더한다).
 * - 편집 모드에서는 제목 줄 오른쪽 끝(검색 단추 왼쪽)에 연필 단추가 생기고, 누르면 방 시트(onEditRoom)가 열린다
 *   (Editable badge — 평소에는 제목 줄을 그대로 돌려주므로 평소 화면이 같다). 오른쪽 아이콘 셋은 가리지 않는다.
 */
export function RoomAppBar({ title, memberCount, theme, onBack, onEditRoom, onMenu }: RoomAppBarProps) {
  const titleRight = 720 - (ACTIONS[0].center - BUTTON.size / 2) + TITLE.gapToActions
  return (
    <header
      data-testid="room-appbar"
      className="absolute inset-x-0 top-0 z-20"
      style={{ paddingTop: 'var(--inset-top)', backgroundColor: theme.appBarBg, color: theme.appBarInk }}
    >
      <div className="relative" style={{ height: u(APPBAR_H) }}>
        <Pressable
          shape="circle"
          circleSize={BUTTON.size}
          aria-label={ROOM_LABEL.back}
          data-testid="room-back"
          onClick={onBack}
          className="absolute size-76"
          style={{ left: u(BUTTON.backLeft), top: u(BUTTON.top) }}
        >
          <BackIcon />
        </Pressable>
        <Editable mode="badge" label="채팅방" testId="room-edit-pencil" onEdit={onEditRoom}>
          <h1
            className="absolute flex min-w-0 whitespace-nowrap"
            style={{
              left: u(TITLE.left),
              right: u(titleRight),
              top: u(TITLE.center - TITLE.lineH / 2),
              fontSize: u(TITLE.fs),
              lineHeight: u(TITLE.lineH),
            }}
          >
            <EditTrigger>
              <span data-testid="room-title" className="min-w-0 truncate font-bold">
                {title}
              </span>
            </EditTrigger>
            {memberCount !== undefined && (
              // 크기는 제목과 같고(textfit 30.8), 굵기는 500 이 가장 가깝다(한 글자라 미확정). 색은 제목처럼 진하다(가장 어두운 값 #002503, video1 t119)
              <span data-testid="room-member-count" className="shrink-0 font-medium" style={{ marginLeft: u(COUNT_GAP) }}>
                {memberCount}
              </span>
            )}
          </h1>
        </Editable>
        {ACTIONS.map((a) => (
          <Pressable
            key={a.key}
            shape="circle"
            circleSize={BUTTON.size}
            aria-label={a.label}
            data-testid={a.testId}
            onClick={a.key === 'menu' ? onMenu : undefined}
            className="absolute size-76"
            style={{ left: u(a.center - BUTTON.size / 2), top: u(BUTTON.top) }}
          >
            {a.icon}
          </Pressable>
        ))}
      </div>
    </header>
  )
}
