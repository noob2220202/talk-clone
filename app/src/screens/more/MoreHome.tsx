import type { ReactNode } from 'react'
import { u } from '@/lib/u'
import { AdCard } from '@/screens/more/AdCard'
import { ChannelAdCard } from '@/screens/more/ChannelAdCard'
import { NowSection } from '@/screens/more/NowSection'
import { PayBar } from '@/screens/more/PayBar'
import { ServiceGrid } from '@/screens/more/ServiceGrid'
import { WeatherCard, WeatherCardPlaceholder } from '@/screens/more/WeatherCard'

/*
 * 더보기 탭 본문(머리 영역 아래). 모든 덩어리는 좌우 여백 30(x 30..689, 폭 660)이다.
 *
 * 본문 바탕(more-top-page1.jpg x 10, more-scrolled-weather.jpg x 10 에서 한 줄씩 잼):
 *   - 맨 위 100: 흰색 → #f5f5f5 (10 마다 1 씩 어두워짐: 256 #fefefe … 347 #f5f5f5)
 *   - 맨 끝 405: #f5f5f5 → 흰색 (약 40.5 마다 1 씩 밝아짐: weather 상태 화면 1082 #f6f6f6 … 1447 #ffffff)
 *   본문과 함께 스크롤된다. 그래서 바탕을 탭 화면이 아니라 본문 상자에 그린다.
 */
const BODY_BACKGROUND = `linear-gradient(to bottom, #ffffff 0, #f5f5f5 ${u(100)}, #f5f5f5 calc(100% - ${u(405)}), #ffffff 100%)`

function MoreBody({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={`px-30 pt-11 ${className}`} style={{ backgroundImage: BODY_BACKGROUND }}>
      {children}
    </div>
  )
}

/**
 * "홈" 칩의 본문. 세로 간격(맨 위 상태 화면 y, docs/spec/more.md 1.2·2절):
 *   본문 시작 251 → pay 띠 262(11) · pay 끝 363 → 그리드 386(23) · 그리드 끝 866 → 광고 889(23)
 *   · 광고 끝 1344 → "카카오 나우" · 카드 1461..2617 → 날씨 2641(24) · 날씨 끝 2815(선 1 포함 2816) → 채널 광고 2838
 *   · 채널 광고 끝 3026 → 본문 끝 3064(38).
 * 본문 끝 3064 는 "끝까지 내린 상태(more-scrolled-weather.jpg)가 스크롤 끝" 이라는 추정에서 나온다:
 *   그때 바탕 그라데이션이 하단 탭 위 가장자리(1467)에서 정확히 흰색이 되고, 최대 스크롤 = 3064 − 1467 = 1597 이 잰 이동량과 같다.
 */
export function MoreHome() {
  return (
    <MoreBody className="pb-38">
      <PayBar />
      <div className="mt-23">
        <ServiceGrid />
      </div>
      <div className="mt-23">
        <AdCard />
      </div>
      <NowSection />
      <div className="mt-24">
        <WeatherCard />
      </div>
      <div className="mt-23">
        <ChannelAdCard />
      </div>
    </MoreBody>
  )
}

/**
 * 불러오는 중(video1 t001, 영상 ±2): pay 띠(가운데 글자 "자산") 아래는 비어 있고, 783 에 빈 날씨 카드만 있다.
 * 본문 끝은 1203: 바닥 그라데이션이 끝까지 내린 상태(video1 t149)와 같은 모양으로 264 위에 있다(1467 − 264).
 *   → 빈 날씨 카드 끝 957 에서 246 아래. 그 사이에 무엇이 자리를 잡고 있는지는 보이지 않아 미확인.
 */
export function MoreLoading() {
  return (
    <MoreBody className="pb-246">
      <PayBar middleLabel="자산" />
      <div className="mt-420">
        <WeatherCardPlaceholder />
      </div>
    </MoreBody>
  )
}
