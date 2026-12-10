import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { getFlag } from '@/app/flags'
import { useNavigateOnce } from '@/app/navigation'
import { ChipIconButton, ChipTabs } from '@/components/chrome/ChipTabs'
import { CountBadge } from '@/components/chrome/CountBadge'
import { MainAppBar } from '@/components/chrome/MainAppBar'
import { TabScreen } from '@/components/chrome/TabScreen'
import { useChatsBadgeCount } from '@/components/chrome/tabBadgeValues'
import { EditAddButton } from '@/components/edit/EditAddButton'
import { openNewRoomSheet } from '@/components/edit/sheets/roomSheet'
import { NewChatIcon, SearchIcon, SettingsIcon } from '@/components/icons/AppBarIcons'
import { OverlayOutlet } from '@/components/overlay/OverlayOutlet'
import { PopoverMenu } from '@/components/overlay/PopoverMenu'
import { ChatList, type ChatFilter, type LoadingState } from '@/screens/chats/ChatList'
import { isAdCardKey, type AdCardKey } from '@/screens/chats/content'
import { ChipPlusIcon } from '@/screens/chats/icons'

/*
 * 채팅 탭(주소 /chats, 안읽음 필터는 /chats?filter=unread). 명세 docs/spec/chats.md.
 *
 * 머리 영역(상단바·칩 줄)의 모양은 chrome 부품이 그리고, 여기서는 이 탭의 내용만 정한다.
 *   - 상단바 오른쪽: 검색 → /search, 새 채팅 → /chats/new(시트), 톱니 → 설정 팝오버.
 *   - 칩: 전체 / 안읽음(안 읽은 수 합계 배지) / "+" 둥근 칩(빨간 점). "+" 를 누른 장면은 없다 → 아무 일 없음.
 *     칩을 바꾸면 주소 기록을 하나 쌓는다: 뒤로 가기로 이전 필터로 돌아간다(ARCHITECTURE 7절).
 *   - 안읽음 배지: 하단 채팅 배지와 같은 숫자(useChatsBadgeCount — 편집 메뉴 "탭 배지"에서 정한 숫자, 없으면 안 읽은 수 합계). 0 이면 숨는다.
 * 설정 팝오버의 네 항목은 누른 장면이 없다 → 누르면 팝오버만 닫힌다(PopoverMenu 의 기본).
 * 시트(/chats/new)는 자식 주소라 OverlayOutlet 에 그려진다(뒤로 가기에도 닫히는 움직임이 보이게, docs/api/ui.md).
 *   시트 주소에 지금의 ?filter 를 붙여 연다: 시트가 떠 있는 동안 밑의 목록이 "전체"로 바뀌지 않게(점검 audit-nav, 기준 v1 t102→t104 밑 화면 그대로).
 * 이동은 useNavigateOnce: 빠르게 두 번 눌러도 기록이 한 칸만 쌓인다(점검 audit-nav "빠른 두 번 누름").
 * 편집 모드: 오른쪽 아래 "+" = 새 채팅방(방 시트 openNewRoomSheet → 만들고 그 방으로). 줄마다 연필은 ChatRow.
 */
export function ChatsTab() {
  const go = useNavigateOnce()
  const [params] = useSearchParams()
  const filter: ChatFilter = params.get('filter') === 'unread' ? 'unread' : 'all'
  const unread = useChatsBadgeCount()
  const [menuOpen, setMenuOpen] = useState(false)
  const loading = loadingFlag()

  // 같은 필터를 다시 누르거나 빠르게 두 번 누르면 useNavigateOnce 가 버린다(누르는 순간의 주소와 견줌)
  const selectFilter = (key: string) => go({ search: key === 'unread' ? '?filter=unread' : '' })
  const openNewChat = () => go({ pathname: '/chats/new', search: window.location.search })
  const enterRoom = (roomId: string) => go(`/chat/${roomId}`)

  return (
    <>
      <TabScreen
        appBar={
          <MainAppBar
            title="채팅"
            // 불러오는 중(video1 t068)에는 제목만 보인다
            actions={
              loading === 'title'
                ? []
                : [
                    { key: 'search', label: '검색', icon: <SearchIcon />, onClick: () => go('/search'), testId: 'chats-search' },
                    { key: 'new', label: '새로운 채팅', icon: <NewChatIcon />, onClick: openNewChat, testId: 'chats-new' },
                    { key: 'settings', label: '설정', icon: <SettingsIcon />, onClick: () => setMenuOpen(true), testId: 'chats-settings' },
                  ]
            }
          />
        }
        subBar={
          loading !== 'title' && (
            <ChipTabs
              value={filter}
              onChange={selectFilter}
              items={[
                { key: 'all', label: '전체', testId: 'chats-filter-all' },
                {
                  key: 'unread',
                  label: '안읽음',
                  badge: unread > 0 && <CountBadge count={unread} />,
                  testId: 'chats-filter-unread',
                },
              ]}
              trailing={
                <ChipIconButton label="추가" testId="chats-chip-add">
                  <ChipPlusIcon />
                </ChipIconButton>
              }
            />
          )
        }
      >
        {loading !== 'title' && <ChatList filter={filter} ad={adFlag()} loading={loading} onEnterRoom={enterRoom} />}
      </TabScreen>
      <EditAddButton label="채팅방 만들기" onPress={() => openNewRoomSheet({ onEnter: enterRoom })} testId="chats-edit-add" />
      <PopoverMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        testId="chats-menu"
        items={SETTINGS_MENU.map(({ label, testId }) => ({ label, testId, onPress: doNothing }))}
      />
      <OverlayOutlet />
    </>
  )
}

/** 톱니 팝오버 항목(video1 t107). 누른 장면이 없어 하는 일이 없다 */
const SETTINGS_MENU = [
  { label: '채팅방 관리', testId: 'chats-menu-manage' },
  { label: '정렬', testId: 'chats-menu-sort' },
  { label: '채팅방 폴더 관리', testId: 'chats-menu-folders' },
  { label: '전체 설정', testId: 'chats-menu-all-settings' },
]

function doNothing() {}

/**
 * 검사용: 맨 위 광고 카드 고르기(플래그 chatsAd = a · c · d(영상 1) · k024 · k033 · k084 · k089 · k112 · k118(영상 3 장면), 명세 5.2·10.2).
 * 플래그가 없거나 모르는 값이면 undefined → 화면 내용(편집에서 바꾼 카드, 없으면 기본 카드 a — ChatList)
 */
function adFlag(): AdCardKey | undefined {
  const value = getFlag<string>('chatsAd', '')
  return isAdCardKey(value) ? value : undefined
}

/** 검사용: 불러오는 중 화면 흉내(플래그 chatsLoading, ChatList 의 LoadingState). 평소에는 '' */
function loadingFlag(): LoadingState {
  const value = getFlag<string>('chatsLoading', '')
  return value === 'title' || value === 'ad' || value === 'list' ? value : ''
}
