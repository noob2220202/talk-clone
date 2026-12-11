import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { getFlag } from '@/app/flags'
import { BottomTabBar } from '@/components/chrome/BottomTabBar'
import { PROMO_TOOLTIP } from '@/components/chrome/content'
import { PromoTooltip } from '@/components/chrome/PromoTooltip'
import { usePromoTooltip } from '@/components/chrome/promoTooltipStore'
import { useTabBadges } from '@/components/chrome/tabBadges'
import { recordTabEntry } from '@/components/chrome/tabNavigation'
import { useUnreadTotal } from '@/data/hooks'

/*
 * 탭 화면(친구·채팅)의 공통 틀: 위는 현재 탭 화면, 아래는 하단 탭.
 *
 * 탭을 바꿀 때(docs/spec/chrome.md 6절):
 *   - 움직임 없음. video1 145.3초 부근에서 한 프레임(33ms) 만에 바뀐다.
 *   - 탭을 떠났다 돌아왔을 때 스크롤 위치가 남는지는 영상에 증거가 없다 → 가장 단순하게, 탭 화면을 새로 그린다(맨 위부터).
 *   - 주소 기록을 어떻게 쌓는지는 components/chrome/tabNavigation.ts(ARCHITECTURE 9절 "하단 탭 이동 기록").
 *     그 판단에 쓰도록 탭 화면이 보일 때마다 "몇 번째 기록에서 어느 탭을 보았는지"를 적는다(TabEntryRecorder).
 * 안내 말풍선: 기본으로 떠 있고 × 를 누르거나 쇼핑 탭을 열면(video1 t127, ShopTab) 닫힌다. 검수용으로 getFlag('promoTooltip', true) 로 끌 수 있다.
 * 앱을 연 직후 불러오는 중(video1 t001, 플래그 moreLoading — 더보기 탭이 그 순간을 그린다): 하단 탭 배지·더보기 점과 말풍선 왼쪽 그림이 아직 없다.
 *   그 순간을 멈춰 보는 검수용 플래그라 여기서 한 번 읽어 두 부품에 넘긴다(평소 앱은 기다림을 재현하지 않는다 — COMMON "불러오는 중 화면").
 * 채팅 탭 배지의 자동 값(안 읽은 수 합계): 저장소 값(useUnreadTotal)을 여기서 읽어 tabBadges 에 적는다(UnreadTotalSync).
 *   탭 틀은 어느 탭에서나 떠 있으므로 채팅 탭을 열지 않아도 맞는다(video1 t002 의 하단 탭에서 이미 128).
 *   처음 읽기 전(undefined)에는 적지 않는다 — 그동안 배지는 prepareData() 가 읽어 둔 값을 쓴다(tabBadges.ts autoUnreadTotal).
 */
export function TabLayout() {
  const dismissed = usePromoTooltip((s) => s.dismissed)
  const promo = getFlag('promoTooltip', true) && !dismissed ? PROMO_TOOLTIP : null
  const loading = getFlag('moreLoading', false)

  return (
    <div className="flex h-full flex-col bg-surface">
      <UnreadTotalSync />
      <TabEntryRecorder />
      <div className="relative min-h-0 flex-1">
        <Outlet />
      </div>
      <div className="relative z-30 shrink-0">
        {promo && <PromoTooltip text={promo.text} iconPending={loading} />}
        <BottomTabBar loading={loading} />
      </div>
    </div>
  )
}

/**
 * 안 읽은 수 합계를 탭 배지의 자동 값으로 잇는다. 하단 채팅 배지·"안읽음" 칩은 이 값과 편집 메뉴에서 정한 숫자를
 * tabBadgeValues.ts 에서 직접 골라 그리므로 여기서 더 적을 것은 없다.
 * 값이 바뀔 때 탭 화면 전체가 다시 그려지지 않도록 따로 둔 빈 부품.
 */
function UnreadTotalSync() {
  const unreadTotal = useUnreadTotal()
  const setUnreadTotal = useTabBadges((s) => s.setUnreadTotal)
  useEffect(() => {
    if (unreadTotal !== undefined) setUnreadTotal(unreadTotal)
  }, [unreadTotal, setUnreadTotal])
  return null
}

/** 주소가 바뀔 때마다 지금 기록 칸의 탭을 적는다(하단 탭 누름이 되돌아갈 칸을 찾는 데 쓴다). 그리는 것은 없다 */
function TabEntryRecorder() {
  const location = useLocation()
  useEffect(() => {
    recordTabEntry()
  }, [location])
  return null
}
