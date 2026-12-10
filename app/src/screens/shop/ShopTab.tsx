import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { usePromoTooltip } from '@/components/chrome/promoTooltipStore'
import { ChipTabs, type ChipItem } from '@/components/chrome/ChipTabs'
import { ChipTag } from '@/components/chrome/ChipTag'
import { MainAppBar } from '@/components/chrome/MainAppBar'
import { TabScreen } from '@/components/chrome/TabScreen'
import { MyBagIcon, SearchIcon, SettingsIcon } from '@/components/icons/AppBarIcons'
import { LoadingSpinner } from '@/screens/shop/LoadingSpinner'
import { PomiWeekPanel } from '@/screens/shop/PomiWeekPanel'
import { ShopHomePanel } from '@/screens/shop/home/ShopHomePanel'
import { readShopPhase } from '@/screens/shop/shopFlags'

/*
 * 쇼핑 탭(docs/spec/shop.md). 기준은 영상뿐이다(video1 t127~t144).
 *
 * 칩은 홈 · 랭킹 · 포미위크 · 톡딜위크(+ "쿠폰" 표) · 나에게 선물. 영상에 보인 데까지만 넣었다(그 뒤는 미확인).
 *   - 탭을 열면 포미위크가 선택되어 있다(t128~t134). 주소 /shop
 *   - 홈은 주소 /shop?tab=home (ARCHITECTURE 7절: 같은 화면 안의 보기 상태는 주소 뒤의 값으로)
 *   - 랭킹·톡딜위크·나에게 선물은 누른 장면이 없어 눌러도 아무 일도 일어나지 않는다.
 * 상단바: 검색 · MY · 설정(빨간 점). 셋 다 누른 장면이 없어 아무 데도 가지 않는다.
 * 칩 줄은 본문 안에 있어 본문과 함께 스크롤된다(맨 위로 되돌아올 때 상단바만 먼저 내려옴, video1 144.2초).
 * 칩 줄 높이 87(칩 71 + 아래 16) → 본문 맨 위가 y 248(t133·t134 포미위크 그림 윗변 247.8). docs/api/chrome.md "쇼핑 탭 머리 영역".
 */
type ShopChip = 'home' | 'pomi'

const CHIP_ITEMS: ChipItem[] = [
  { key: 'home', label: '홈', testId: 'shop-chip-home' },
  { key: 'ranking', label: '랭킹', testId: 'shop-chip-ranking' },
  { key: 'pomi', label: '포미위크', testId: 'shop-chip-pomi' },
  // 노란 "쿠폰" 표는 공용 ChipTag. 간격 9 는 chrome 이 video1 t131·t134·t137 에서 잰 값(docs/api/chrome.md)
  { key: 'talkdeal', label: '톡딜위크', badge: <ChipTag>쿠폰</ChipTag>, badgeGap: 9, testId: 'shop-chip-talkdeal' },
  { key: 'gift', label: '나에게 선물', testId: 'shop-chip-gift' },
]

/** 칩 줄 높이(u): 칩 71 + 아래 여백 16 → 본문 248 부터 */
const SHOP_CHIP_ROW_H = 87

export function ShopTab() {
  const [params, setParams] = useSearchParams()
  const phase = readShopPhase()
  const chip: ShopChip = params.get('tab') === 'home' ? 'home' : 'pomi'
  // 하단 탭 위 안내 말풍선은 쇼핑 탭을 연 순간 사라지고 다시 나오지 않는다(video1 t127, promoTooltipStore.ts)
  const dismissPromo = usePromoTooltip((s) => s.dismiss)
  useEffect(() => dismissPromo(), [dismissPromo])

  const selectChip = (key: string) => {
    if (key === chip || (key !== 'home' && key !== 'pomi')) return
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      if (key === 'home') next.set('tab', 'home')
      else next.delete('tab')
      return next
    })
  }

  // 하단 탭을 누른 직후(t127): 상단바에 제목만 있고 칩 줄도 없다. 가운데에 도는 원.
  if (phase === 'spinner') {
    return (
      <>
        <TabScreen appBar={<MainAppBar title="쇼핑" actions={[]} />} />
        {/* 원의 가운데 y 758.9(영상) ≈ 상태바 아래(48)~하단 탭 위(1467)의 가운데 757.5 → 그 영역의 가운데에 둔다 */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center" style={{ top: 'var(--inset-top)' }}>
          <LoadingSpinner />
        </div>
      </>
    )
  }

  return (
    <TabScreen
      subBarPlacement="body"
      appBar={
        <MainAppBar
          title="쇼핑"
          actions={[
            { key: 'search', label: '검색', icon: <SearchIcon />, testId: 'shop-search' },
            { key: 'my', label: 'MY', icon: <MyBagIcon />, testId: 'shop-my' },
            { key: 'settings', label: '설정', icon: <SettingsIcon />, dot: true, testId: 'shop-settings' },
          ]}
        />
      }
      subBar={<ChipTabs scrollable rowHeight={SHOP_CHIP_ROW_H} testId="shop-chips" items={CHIP_ITEMS} value={chip} onChange={selectChip} />}
    >
      {/* blank: 아이콘·칩은 보이고 본문만 흰 빈칸인 순간(t129, t135). 검수용 플래그로만 */}
      {phase === 'ready' && (chip === 'home' ? <ShopHomePanel /> : <PomiWeekPanel />)}
    </TabScreen>
  )
}

