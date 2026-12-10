import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ChipTabs } from '@/components/chrome/ChipTabs'
import { CountBadge } from '@/components/chrome/CountBadge'
import { MainAppBar } from '@/components/chrome/MainAppBar'
import { TabScreen } from '@/components/chrome/TabScreen'
import { useTabBadgeValues } from '@/components/chrome/tabBadgeValues'
import { OpenChatAddIcon, SearchIcon, SettingsIcon } from '@/components/icons/AppBarIcons'

/*
 * 지금 탭. 지금은 머리 영역만 있다(본문은 now 화면 담당이 채운다).
 * now.jpg 의 상단바 아이콘은 다른 탭보다 오른쪽에 있다: 가운데 x 515 / 590 / 665 (다른 탭은 512 / 588 / 664).
 * 칩: 오픈채팅(배지 25, 선택) / 취향저격 숏폼(앞에 하트 그림, x 278..311, y 182..211).
 */
export function NowTab() {
  const navigate = useNavigate()
  const [chip, setChip] = useState('openchat')
  const count = useTabBadgeValues().now

  return (
    <TabScreen
      appBar={
        <MainAppBar
          title="지금"
          actionCenters={[515, 590, 665]}
          actions={[
            { key: 'search', label: '검색', icon: <SearchIcon />, onClick: () => navigate('/search'), testId: 'now-search' },
            { key: 'openchat', label: '오픈채팅 만들기', icon: <OpenChatAddIcon /> },
            { key: 'settings', label: '설정', icon: <SettingsIcon /> },
          ]}
        />
      }
      subBar={
        <ChipTabs
          value={chip}
          onChange={setChip}
          items={[
            { key: 'openchat', label: '오픈채팅', badge: count > 0 && <CountBadge count={count} />, testId: 'now-chip-openchat' },
            { key: 'shortform', label: '취향저격 숏폼', icon: <HeartArrowIcon />, testId: 'now-chip-shortform' },
          ]}
        />
      }
    >
      <div className="h-2000" />
    </TabScreen>
  )
}

/**
 * 취향저격 숏폼 칩 앞의 그림(화살이 꽂힌 빨간 하트). 원본은 그림 이미지인데 이 구역에서는 자산을 자를 수 없어
 * 비슷한 모양으로 그렸다. now 화면 담당이 원본을 잘라 바꾸면 된다(now.jpg x 278..311, y 182..211).
 */
function HeartArrowIcon() {
  return (
    <svg viewBox="278 182 33 30" className="h-30 w-33" aria-hidden="true">
      <path d="M280 189 L306 205" stroke="#7b8bd6" strokeWidth={2.5} strokeLinecap="round" />
      <path d="M294 210 C287 205 281.5 200.5 281.5 194.5 C281.5 190.5 284.5 188 288 188 C290.8 188 292.6 189.6 294 191.5 C295.4 189.6 297.2 188 300 188 C303.5 188 306.5 190.5 306.5 194.5 C306.5 200.5 301 205 294 210 Z" fill="#f23d4f" />
    </svg>
  )
}
