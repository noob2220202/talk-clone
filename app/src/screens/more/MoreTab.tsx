import { useNavigate } from 'react-router'
import { getFlag } from '@/app/flags'
import { ChipTabs } from '@/components/chrome/ChipTabs'
import { MainAppBar } from '@/components/chrome/MainAppBar'
import { TabScreen } from '@/components/chrome/TabScreen'
import { ScanIcon, SearchIcon, SettingsIcon } from '@/components/icons/AppBarIcons'
import { MoreHome, MoreLoading } from '@/screens/more/MoreHome'

/*
 * 더보기 탭(/more). 시작 화면 다음의 첫 화면이다(ARCHITECTURE 9절).
 * 기준: more-top-page1~3.jpg, more-scrolled-cards.jpg, more-scrolled-weather.jpg, video1 t001~t003·t145~t155.
 * 명세: docs/spec/more.md
 *
 * - 칩은 "홈" 만 내용이 있다. "지갑"·"게임" 을 누른 화면은 기준 자료에 없어 눌러도 바뀌지 않는다.
 * - 상단바: 검색은 다른 탭과 같이 통합 검색으로 간다(chrome 이 정한 연결). 스캔·설정은 누른 결과가 자료에 없다.
 * - 탭 화면 바탕은 흰색이다. 회색 바탕과 위·아래 그라데이션은 본문(MoreHome)이 그리고,
 *   본문이 화면보다 짧을 때(불러오는 중, video1 t001) 그 아래는 흰색으로 보인다.
 *
 * 검수용 플래그 moreLoading(기본 false): 앱을 연 직후 1초쯤 보이는 "불러오는 중" 모습(video1 t001).
 * 진짜 서버가 없어 기다릴 것이 없으므로 실제 동작에서는 보이지 않는다(COMMON 4.4).
 * 그때는 칩이 모두 선택 안 된 모양이고, 설정의 빨간 점이 없다.
 */
export function MoreTab() {
  const navigate = useNavigate()
  const loading = getFlag('moreLoading', false)

  return (
    <TabScreen
      className="bg-surface"
      appBar={
        <MainAppBar
          title="더보기"
          actions={[
            { key: 'search', label: '검색', icon: <SearchIcon />, onClick: () => navigate('/search'), testId: 'more-search' },
            { key: 'scan', label: '코드 스캔', icon: <ScanIcon />, testId: 'more-scan' },
            { key: 'settings', label: '설정', icon: <SettingsIcon />, dot: !loading, testId: 'more-settings' },
          ]}
        />
      }
      subBar={
        <ChipTabs
          value={loading ? '' : 'home'}
          items={[
            { key: 'home', label: '홈', testId: 'more-chip-home' },
            { key: 'wallet', label: '지갑', testId: 'more-chip-wallet' },
            { key: 'game', label: '게임', testId: 'more-chip-game' },
          ]}
        />
      }
    >
      {loading ? <MoreLoading /> : <MoreHome />}
    </TabScreen>
  )
}
