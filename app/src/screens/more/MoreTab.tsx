import { useSearchParams } from 'react-router'
import { getFlag } from '@/app/flags'
import { useNavigateOnce } from '@/app/navigation'
import { ChipTabs } from '@/components/chrome/ChipTabs'
import { MainAppBar } from '@/components/chrome/MainAppBar'
import { TabScreen } from '@/components/chrome/TabScreen'
import { ScanIcon, SearchIcon, SettingsIcon } from '@/components/icons/AppBarIcons'
import { GameView } from '@/screens/more/GameView'
import { MoreHome, MoreLoading } from '@/screens/more/MoreHome'
import { parseMoreTab, type MoreTabKey } from '@/screens/more/moreTabs'
import { MoreSpinner } from '@/screens/more/MoreSpinner'
import { WalletView } from '@/screens/more/WalletView'

/*
 * 더보기 탭(/more). 칩 셋: 홈(값 없음) · 지갑(?tab=wallet) · 게임(?tab=game) — ARCHITECTURE 7절의 주소 규칙.
 * 기준: 스크린샷3 #27~#31(홈), 영상3 k063~k082(홈·지갑·게임·설정 열기), 옛 video1 t001(불러오는 중). 명세: docs/spec/more.md
 *
 * - 칩을 누르면 주소가 바뀌고 본문이 바로 바뀐다(영상3 f2932→f2933, f2975→f2976 에서 칩 선택이 한 프레임 만에 바뀜).
 *   친구 탭의 보기 칩과 같이 새 기록으로 연다(useNavigateOnce).
 * - 상단바: 검색은 통합 검색(chrome 이 정한 연결), 톱니는 설정(/settings, 영상3 k075→k076). 스캔은 누른 결과가 자료에 없다.
 * - 탭 화면 바탕은 흰색이다. 홈의 회색 바탕과 위·아래 그라데이션은 본문(MoreHome)이 그린다.
 *
 * 검수용 플래그(기본은 모두 false — 진짜 서버가 없어 기다릴 것이 없으므로 실제 동작에서는 보이지 않는다, COMMON 4.4):
 *   moreLoading        앱을 연 직후 "불러오는 중"(video1 t001). 칩이 모두 선택 안 된 모양이고 설정의 빨간 점이 없다
 *   moreHomeLoading    영상3 k063(f2639): 홈 칩을 막 연 순간(MoreHome loading)
 *   moreWalletLoading  영상3 k070(f2938~f2949): 지갑 칩 본문 자리에 도는 원
 *   moreWalletStage    'white'(f2933~f2937 · f2950~f2957): 도는 원 앞뒤의 흰 본문(원 없음)
 *   moreGameLoading    영상3 k072(f2976~f2991): 게임 칩 본문 자리에 도는 원
 *   moreGameStage      'white'(f2992~f2997, 원 없는 흰 본문) · 'blank'(f2998~f3001) · 'partial'(f3002): 도는 원 다음 게임 칩이 그려지는 차례(GameView 참고)
 */
export function MoreTab() {
  const go = useNavigateOnce()
  const [params] = useSearchParams()
  const tab = parseMoreTab(params.get('tab'))
  const loading = getFlag('moreLoading', false)
  // 지금 칩과 같은지는 누르는 순간의 주소로 본다(useNavigateOnce). 다시 그리기 전의 tab 과 견주면 빠른 두 번째 누름을 잘못 버린다
  const changeTab = (key: string) => go({ search: key === 'home' ? '' : `?tab=${key}` })

  return (
    <TabScreen
      className="bg-surface"
      appBar={
        <MainAppBar
          title="더보기"
          actions={[
            { key: 'search', label: '검색', icon: <SearchIcon />, onClick: () => go('/search'), testId: 'more-search' },
            { key: 'scan', label: '코드 스캔', icon: <ScanIcon />, testId: 'more-scan' },
            { key: 'settings', label: '설정', icon: <SettingsIcon />, dot: !loading, onClick: () => go('/settings'), testId: 'more-settings' },
          ]}
        />
      }
      subBar={
        <ChipTabs
          value={loading ? '' : tab}
          onChange={changeTab}
          items={[
            { key: 'home', label: '홈', testId: 'more-chip-home' },
            { key: 'wallet', label: '지갑', testId: 'more-chip-wallet' },
            { key: 'game', label: '게임', testId: 'more-chip-game' },
          ]}
        />
      }
    >
      {loading ? <MoreLoading /> : <MoreBodyFor tab={tab} />}
    </TabScreen>
  )
}

function MoreBodyFor({ tab }: { tab: MoreTabKey }) {
  if (tab === 'wallet') {
    if (getFlag('moreWalletLoading', false)) return <ChipSpinner />
    if (getFlag<string>('moreWalletStage', '') === 'white') return <ChipSpinner hidden />
    return <WalletView />
  }
  if (tab === 'game') {
    if (getFlag('moreGameLoading', false)) return <ChipSpinner />
    const stage = getFlag<string>('moreGameStage', '')
    if (stage === 'white') return <ChipSpinner hidden />
    return <GameView stage={stage === 'blank' || stage === 'partial' ? stage : undefined} />
  }
  return <MoreHome loading={getFlag('moreHomeLoading', false)} />
}

/**
 * 지갑·게임 칩을 막 연 순간: 흰 본문 가운데 도는 원(MoreSpinner — 영상3 f2938~f2949, f2976~f2991).
 * 원 앞뒤로는 원 없이 흰 본문만 보인다(hidden — 지갑 f2933~f2937·f2950~f2957, 게임 f2992~f2997, 모두 #ffffff).
 * 원의 가운데 (359.8, 985.2)(MoreSpinner 의 잰 값) → 본문 시작 251 에서 734.2 아래 → 원 위 끝 = 734.2 − 37.5 = 696.7 ≈ 696.5(가운데 985.0).
 * 가로는 가운데 맞춤(360.0, 0.2 차이). 캡처에서는 원이 948 부터 그려진다(반 픽셀을 내려 맞춤 → 가운데 985.5, 잰 값과 0.3 차이).
 */
function ChipSpinner({ hidden = false }: { hidden?: boolean }) {
  return (
    <div data-testid="more-chip-spinner" className="flex justify-center bg-white pt-696.5">
      {hidden ? <span aria-hidden="true" className="size-75" /> : <MoreSpinner />}
    </div>
  )
}
