import { useEffect, useMemo, useRef, useState } from 'react'
import { FriendActionHost } from '@/screens/friends/FriendActions'
import { useSearchParams } from 'react-router'
import { getFlag } from '@/app/flags'
import { useNavigateOnce } from '@/app/navigation'
import { ChipTabs } from '@/components/chrome/ChipTabs'
import { type FriendsView, useFriendsView } from '@/components/chrome/friendsView'
import { type AppBarAction, MainAppBar } from '@/components/chrome/MainAppBar'
import { TabScreen } from '@/components/chrome/TabScreen'
import { EditAddButton } from '@/components/edit/EditAddButton'
import { AddFriendIcon, SearchIcon, SettingsIcon } from '@/components/icons/AppBarIcons'
import { OverlayOutlet } from '@/components/overlay/OverlayOutlet'
import { PopoverMenu } from '@/components/overlay/PopoverMenu'
import { useContent } from '@/data/content'
import { FeedPanel } from '@/screens/feed/FeedPanel'
import { FRIENDS_CONTENT_KEY, sanitizeImage, TOPBAR_GIFT } from '@/screens/friends/content'
import { FriendSheetContext, openNewFriendSheet, useFriendSheetOpener } from '@/screens/friends/friendSheets'
import { useFriendsPanelData } from '@/screens/friends/friendsData'
import { FriendsPanel } from '@/screens/friends/FriendsPanel'
import { MyProfile } from '@/screens/friends/MyProfile'
import { SquarePlusIcon, TopbarGift } from '@/screens/friends/icons'
import { SLIDE_TO_FEED, SLIDE_TO_FRIENDS } from '@/screens/friends/slide'
import { ViewSlider } from '@/screens/friends/ViewSlider'

/*
 * 친구 탭(/friends). 두 보기가 있다: 친구 목록(값 없음)과 소식(?view=feed, 본문은 feed 담당의 FeedPanel).
 *
 * 머리 영역(두 보기 공통, friends.jpg · video1 t006):
 *   - 상단바 왼쪽: 내 프로필 + 이름(MyProfile).
 *   - 오른쪽 아이콘 가운데 x 437, 512, 588, 664: 검색 · (친구 보기: 사람+ / 소식 보기: 네모 안 +) · 선물 그림 · 설정.
 *     칩을 누르면 둘째 아이콘이 그 자리에서 바로 바뀐다(video1 19.97초, 25.40초).
 *   - 칩 줄: 친구 · 소식.
 * 누르면:
 *   - 사람+ → 친구 추가 시트(/friends/add, video1 t027 → t028). 시트는 OverlayOutlet 자리에 그려진다.
 *   - 검색 → 통합 검색(/search, video3 k000 → k002). 친구 보기에서만: 소식 보기에서 누른 장면은 기준에 없다.
 *   - 톱니 → 설정 팝오버(screenshots3 #02, video3 k012~k015). 친구 보기에서만(소식 보기는 기준에 없음).
 *     항목 넷(멀티프로필 · 친구 목록 편집 · 친구 관리 · 전체 설정)은 누른 장면이 기준에 없다.
 *     '전체 설정'은 설정 화면(/settings, 더보기 톱니와 같은 화면)으로 간다 — 기준 영상에는 없는 진입이고 웹 안내 글이 근거다
 *     (docs/spec/friends.md 9.8: "톱니 → [전체 설정] → '설정' 페이지에서 '친구' 메뉴", 더보기는 "[더보기] > [설정] > [친구]").
 *     팝오버가 닫히는 움직임이 끝난 뒤 옮긴다 — 닫히며 걷어 내는 기록 칸(useBackDismiss 의 navigate(-1))과 이동이 엉키지 않게(EditHost closeThen 과 같은 까닭).
 *     나머지 셋은 누르면 팝오버만 닫힌다(채팅 탭 팝오버와 같음).
 *     상자 #02: x 320..688(폭 368 → 오른쪽 32), y 135..495(4 × 90), 반지름 24. 공용 PopoverMenu 의 기본(채팅 탭, 영상 잰 값 367 · 33.5)과
 *     폭·오른쪽만 달라 넘긴다. 글자 색(#191919, 공용은 #222222)과 움직임 비교는 docs/requests/video3-friends.md.
 *   - 내 프로필(그림·이름 칸) → /profile/me(MyProfile).
 *   - 칩 → 주소의 보기 값을 바꾼다. 뒤로 가기로 앞 보기로 돌아가도록 history 에 쌓는다(ARCHITECTURE 7절).
 *     바뀔 때 본문이 가로로 밀린다(ViewSlider, 잰 값은 slide.ts).
 *   - 네모 안 +·선물(쿠폰)·소식 보기의 검색·설정: 누른 뒤의 화면이 기준에 없다 → 눌림 표시만.
 *   - 사람+·칩은 useNavigateOnce 로 옮긴다: 빠르게 두 번 눌러도 기록이 한 칸만 쌓인다(docs/audit/before-edit.json byPkg.friends).
 * 편집 모드(docs/EDITING.md 4절 friends, docs/api/friends.md 2절): 친구 보기에서 오른쪽 아래 "+" = 새 친구.
 *   소식 보기의 "+"는 feed 담당의 FeedPanel 이 그린다(한 화면에 하나 — 지금 보기의 것만).
 *   친구 줄을 누르면 여는 시트(1:1 채팅으로 갈 navigate 포함)를 FriendSheetContext 로 줄들에 내려 준다.
 * 하단 탭 "친구" 가 다음에 이 보기로 열리도록 지금 보기를 기억해 둔다(useFriendsView, ARCHITECTURE 9절).
 * 친구 보기의 데이터는 보기와 상관없이 여기서 계속 읽어 둔다(friendsData.ts 에 까닭).
 * 친구 본문은 소식을 보는 동안에도 숨겨 둔 채 그려 둔다(ViewSlider 의 keepMounted 에 까닭). 소식 본문은 feed 담당의 것이라 보통대로 둔다.
 */
const VIEW_ORDER = ['friends', 'feed'] as const
const KEEP_MOUNTED = ['friends'] as const

/**
 * 검사용: 처음 열 때 불러오는 중 화면 흉내(플래그 friendsLoading, docs/spec/friends.md 0절·8절). 평소에는 ''.
 *   'entry'  video1 t004: 상단바에 내 프로필 그림만(이름·아이콘 없음), 칩 둘 다 선택 안 됨, 본문 비어 있음.
 *   'banner' video1 t007: 상단바·칩은 다 됨, 배너 자리는 비어 있고(흰색) 업데이트 프로필 구역은 아직 없다 → 생일인 친구가 그 자리로 올라온다.
 *   'banner-v3' video3 k113(f4416~f4441, 채팅 탭 → 친구 탭으로 다시 들어옴): 배너 자리만 450ms 동안 흰색이고 업데이트 프로필·생일 구역은
 *     처음부터 그대로다. 그 뒤 배너가 약 0.2초 동안 커지며 짙어진다(AdBanner reveal, 잰 표는 bannerReveal.ts).
 * 실제 앱은 이 상태를 만들지 않는다(데이터를 첫 화면 전에 읽는다).
 */
export type FriendsLoading = '' | 'entry' | 'banner' | 'banner-v3'
function loadingFlag(): FriendsLoading {
  const value = getFlag<string>('friendsLoading', '')
  return value === 'entry' || value === 'banner' || value === 'banner-v3' ? value : ''
}

export function FriendsTab() {
  const go = useNavigateOnce()
  const [params] = useSearchParams()
  const view: FriendsView = params.get('view') === 'feed' ? 'feed' : 'friends'
  const rememberView = useFriendsView((s) => s.setView)
  useEffect(() => rememberView(view), [rememberView, view])
  const friendsData = useFriendsPanelData()
  const loading = loadingFlag()
  const openFriendSheet = useFriendSheetOpener()
  const storedGift = useContent<unknown>(FRIENDS_CONTENT_KEY.topbarGift, TOPBAR_GIFT)
  const gift = useMemo(() => (storedGift === TOPBAR_GIFT ? TOPBAR_GIFT : sanitizeImage(storedGift, TOPBAR_GIFT)), [storedGift])
  const [menuOpen, setMenuOpen] = useState(false)
  // 팝오버 항목이 맡긴 다음 일(닫힘 움직임이 끝나면 부른다). 바깥 누름·뒤로 가기로 닫히면 비어 있다
  const afterMenu = useRef<(() => void) | null>(null)
  const runAfterMenu = () => {
    const next = afterMenu.current
    afterMenu.current = null
    next?.()
  }
  const friendsView = view === 'friends'

  // 지금 보기와 같은지는 누르는 순간의 주소로 본다(useNavigateOnce). 다시 그리기 전의 view 와 견주면 빠른 두 번째 누름을 잘못 버린다
  const changeView = (key: string) => go({ search: key === 'feed' ? '?view=feed' : '' })

  const actions: AppBarAction[] = loading === 'entry' ? [] : [
    { key: 'search', label: '검색', icon: <SearchIcon />, onClick: friendsView ? () => go('/search') : undefined, testId: 'friends-search' },
    view === 'feed'
      ? { key: 'feed-add', label: '추가', icon: <SquarePlusIcon />, testId: 'feed-topbar-add' }
      : { key: 'add', label: '친구 추가', icon: <AddFriendIcon />, onClick: () => go('/friends/add'), testId: 'friends-add' },
    { key: 'gift', label: gift.label, icon: <TopbarGift src={gift.src} />, testId: 'friends-topbar-gift' },
    { key: 'settings', label: '설정', icon: <SettingsIcon />, onClick: friendsView ? () => setMenuOpen(true) : undefined, testId: 'friends-settings' },
  ]

  return (
    <FriendSheetContext value={openFriendSheet}>
      <TabScreen
        appBar={<MainAppBar leading={<MyProfile avatarOnly={loading === 'entry'} />} actionCenters={[437, 512, 588, 664]} actions={actions} />}
        subBar={
          <ChipTabs
            value={loading === 'entry' ? '' : view}
            onChange={changeView}
            items={[
              { key: 'friends', label: '친구', testId: 'friends-chip-friends' },
              { key: 'feed', label: '소식', testId: 'friends-chip-feed' },
            ]}
          />
        }
      >
        {loading !== 'entry' && (
          <ViewSlider
            view={view}
            order={VIEW_ORDER}
            keepMounted={KEEP_MOUNTED}
            transitionFor={(_, to) => (to === 'feed' ? SLIDE_TO_FEED : SLIDE_TO_FRIENDS)}
            render={(v, phase) =>
              v === 'feed' ? (
                <FeedPanel />
              ) : (
                <FriendsPanel data={friendsData} phase={phase} topLoading={loading === 'banner'} bannerReveal={loading === 'banner-v3'} />
              )
            }
          />
        )}
      </TabScreen>
      {view !== 'feed' && <EditAddButton label="친구 추가" onPress={openNewFriendSheet} />}
      <OverlayOutlet />
      <FriendActionHost />
      <PopoverMenu
        open={menuOpen && friendsView}
        onClose={() => setMenuOpen(false)}
        onExited={runAfterMenu}
        right={MENU_RIGHT}
        width={MENU_WIDTH}
        testId="friends-menu"
        items={SETTINGS_MENU.map(({ label, testId, to }) => ({
          label,
          testId,
          onPress: to
            ? () => {
                afterMenu.current = () => go(to)
              }
            : doNothing,
        }))}
      />
    </FriendSheetContext>
  )
}

/** 설정 팝오버(#02): 상자 오른쪽 끝 688 → 720 − 688 = 32, 폭 368(320..688) */
const MENU_RIGHT = 32
const MENU_WIDTH = 368

/**
 * 설정 팝오버 항목(#02 위에서부터, 줄중심 181.7 · 271.9 · 361.8 · 451.8 = 90 간격).
 * to: 누르면 갈 주소(전체 설정 → 설정 화면, 웹 근거 — 위 주석). 없으면 닫히기만 한다(다음 화면 미확인).
 */
const SETTINGS_MENU: readonly { label: string; testId: string; to?: string }[] = [
  { label: '멀티프로필', testId: 'friends-menu-multiprofile' },
  { label: '친구 목록 편집', testId: 'friends-menu-edit-list' },
  { label: '친구 관리', testId: 'friends-menu-manage' },
  { label: '전체 설정', testId: 'friends-menu-settings', to: '/settings' },
]

function doNothing() {}
