import type { ComponentType, ReactNode, SVGProps } from 'react'
import { NavLink } from 'react-router'
import { CountBadge } from '@/components/chrome/CountBadge'
import { TAB_BAR_H } from '@/components/chrome/metrics'
import { useFriendsView } from '@/components/chrome/friendsView'
import { useTabBadgeValues } from '@/components/chrome/tabBadgeValues'
import { type TabKey, useBottomTabPress } from '@/components/chrome/tabNavigation'
import { TabChatsIcon, TabFriendsIcon, TabMoreIcon, TabNowIcon, TabShopIcon } from '@/components/icons/TabIcons'
import { u } from '@/lib/u'

/*
 * 하단 탭(친구·채팅·지금·쇼핑·더보기). 글자 없이 아이콘만 있다.
 *
 * 잰 값(friends/chats/now/more-top-page1.jpg, 넷 모두 같다):
 *   - 위 가장자리 y 1467, 위 경계선 없음, 바탕 #ffffff(불투명).
 *   - 아이콘 가운데 x 79.2 / 219.6 / 360 / 500.4 / 640.8 → 간격 140.4 = (720 − 9 − 9) / 5.
 *     그래서 좌우 여백 9 + 같은 폭 5칸으로 나눈다. 아이콘 세로 가운데 y 1519.5 = 내용 높이(105)의 가운데.
 *   - 선택: --color-tab-on(#2f363e), 비선택: --color-tab-off(#b8bcbf). 모양은 같다.
 *   - 배지 윗변 y 1489(내용 위에서 22). 왼쪽 변: 채팅 228.0(탭 가운데 +8.4), 지금 368.0(+8).
 *     (채팅은 처음에 229.5(+10)로 적었는데, 배지 가운데 줄 y 1503 에서 화소 덮임으로 다시 재니 friends.jpg·chats.jpg·스크린샷 3 #01·#22·#27 모두
 *      왼쪽 변 228.0 이었다 — 2026-12-11. 위·아래 줄은 알약의 둥근 끝이라 안쪽으로 들어가 보인다)
 *   - 더보기 빨간 점: 가운데 (675, 1493), 지름 9 → 아이콘 가운데에서 +34.2, 위에서 21.5.
 * 배지 값은 tabBadgeValues.ts(편집 메뉴 "탭 배지"에서 바꾼 값, 채팅은 기본이 안 읽은 수 합계).
 * 앱을 연 직후 불러오는 중(video1 t001 — 다음 초 t002 에 배지 128·25 와 점이 나타난다)에는 배지·점이 없다 → loading 이면 그리지 않는다.
 *   TabLayout 이 플래그 moreLoading(그 순간을 멈춰 보는 검수용, 더보기 탭이 불러오는 중)일 때 켠다.
 * 숫자가 999 를 넘으면 "999+"(CountBadge 기본값. 카카오 고객센터: 채팅 목록 배지는 999+ 까지 — CountBadge 주석).
 *
 * 누르면: 친구 → 친구 탭(마지막에 본 보기, friendsView.ts), 채팅 → 채팅 탭. 기록을 쌓는 방법은 tabNavigation.ts
 *   (안드로이드 탐색 원칙: 채팅 탭에서 뒤로 = 친구 탭, 친구 탭에서 뒤로 = 앱 밖).
 * 지금·쇼핑·더보기: 12-09 에 뺐다가 2026-12-10 사용자 요청으로 되살렸다(docs/HANDOFF.md 3절). 누르면 그 탭으로 간다.
 */
type TabDef = {
  /** 검수용 이름(data-testid="tab-<key>") */
  key: string
  /** 누르면 갈 탭. 없으면 눌러도 아무 일이 없다 */
  tab?: TabKey
  label: string
  Icon: ComponentType<SVGProps<SVGSVGElement>>
  /** 배지 왼쪽 변이 탭 가운데에서 몇 u 오른쪽인가 */
  badgeLeft?: number
}

const TABS: TabDef[] = [
  { key: 'friends', tab: 'friends', label: '친구', Icon: TabFriendsIcon },
  { key: 'chats', tab: 'chats', label: '채팅', Icon: TabChatsIcon, badgeLeft: 8.4 },
  { key: 'now', tab: 'now', label: '지금', Icon: TabNowIcon, badgeLeft: 8 },
  { key: 'shop', tab: 'shop', label: '쇼핑', Icon: TabShopIcon },
  { key: 'more', tab: 'more', label: '더보기', Icon: TabMoreIcon },
]

const TAB_CLASS = 'relative flex flex-1 items-center justify-center'

export function BottomTabBar({ loading = false }: { loading?: boolean }) {
  const { chats, now, moreDot } = useTabBadgeValues()
  const counts: Record<string, number> = { chats, now }
  // 친구 탭은 마지막에 본 보기(처음에는 소식)로 연다. friendsView.ts 참고.
  const friendsView = useFriendsView((s) => s.view)
  const pressTab = useBottomTabPress()

  return (
    <nav aria-label="하단 탭" className="relative shrink-0 bg-surface" style={{ paddingBottom: 'var(--inset-bottom)' }}>
      <div className="flex px-9" style={{ height: u(TAB_BAR_H) }}>
        {TABS.map(({ key, tab, label, Icon, badgeLeft }) => {
          const count = counts[key] ?? 0
          const marks: ReactNode = (
            <>
              <Icon />
              {!loading && badgeLeft !== undefined && count > 0 && (
                <CountBadge count={count} className="absolute top-22" style={{ left: `calc(50% + ${u(badgeLeft)})` }} />
              )}
              {!loading && key === 'more' && moreDot && (
                <span className="absolute top-21.5 size-9 rounded-full bg-badge" style={{ left: `calc(50% + ${u(34.2 - 4.5)})` }} />
              )}
            </>
          )
          if (!tab) {
            return (
              <button key={key} type="button" aria-label={label} data-testid={`tab-${key}`} className={`${TAB_CLASS} text-tab-off`}>
                {marks}
              </button>
            )
          }
          const to = tab === 'friends' && friendsView === 'feed' ? '/friends?view=feed' : `/${tab}`
          return (
            <NavLink
              key={key}
              to={to}
              aria-label={label}
              data-testid={`tab-${key}`}
              className={({ isActive }) => `${TAB_CLASS} ${isActive ? 'text-tab-on' : 'text-tab-off'}`}
              // NavLink 는 선택 표시(isActive)와 주소(href)만 맡고, 이동은 tabNavigation 이 정한다(기본 이동을 막는다).
              onClick={(e) => {
                e.preventDefault()
                pressTab(tab, to, e.timeStamp)
              }}
            >
              {marks}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
