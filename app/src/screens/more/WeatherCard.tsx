import type { ReactNode } from 'react'
import { Editable } from '@/components/edit/Editable'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import type { Forecast } from '@/screens/more/content'
import { LocateIcon } from '@/screens/more/icons'
import { ImageSlot } from '@/screens/more/ImageSlot'
import { openWeatherSheet } from '@/screens/more/moreSheets'
import { useWeather } from '@/screens/more/useMoreContent'

/*
 * 날씨 카드. 잰 값(스크린샷3 #30 — 옛 more-scrolled-weather.jpg 와 같은 자리. 카드 30,1044,660,174 — docs/spec/more.md 1.6절. 아래 "카드 기준"은 카드 왼쪽 위 기준):
 *   - 흰 바탕, 모서리 22. 아래 변 바로 밖에 1 #e6e6e6, 옆 변 바로 밖에 1 #f3f3f3, 위 변에는 선 없음
 *     (흰 부분은 1044..1217 = 174, 1218 에 선). 그림자인지 테두리인지는 미확인이라 잰 선만 그대로 그린다
 *   - 지역명: 21.5 중간 굵기, 잉크 시작 +31, 줄 가운데 +43.5
 *   - 지금 날씨 그림 74x60 은 (+27, +78)(#30 은 구름+달, 6°). 지금 기온 58.5 보통 굵기, 잉크 시작 +110(구름 끝에서 9), 잉크 +86..+128
 *     (textfit 의 줄 가운데 +105.5 로 두면 이 큰 숫자는 잉크가 3 위로 그려져, 겹쳐 보고 잉크를 맞췄다 → 줄 가운데 +108.5)
 *   - 내일 오전·오후: 글자 21.5 중간 굵기 줄 가운데 +86.5, 그 아래 날씨 그림 41x42(+97..+139, #30 은 해+구름) + 기온 37.5 보통 굵기 줄 가운데 +121
 *     글자와 [그림 + 기온]은 서로 가운데 맞춤이고, 글자는 그보다 1.5 오른쪽에 그려진다(두 묶음 모두. 글꼴 차이로 보고 그대로 옮김).
 *     지금 기온 잉크 끝 189 → 오전 그림 잉크 232, 오전 기온 잉크 끝 295 → 오후 그림 잉크 318
 *   - 현재 위치 버튼: 지름 53 원(+577,+61), 흰 바탕, 테두리 1 #e0e0e0, 안에 조준 아이콘
 * 가로 배치는 흐름(flex)으로 두어, 기온 자릿수가 늘어도(−10°) 뒤의 묶음이 밀려날 뿐 겹치지 않는다.
 * 편집으로 예보 이름이 길어지면: 줄의 오른쪽 끝을 현재 위치 버튼(+577)에서 16 앞(+561)으로 막고, 예보 이름만 말줄임으로 자른다
 * (검수 2026-12-11: 전에는 13~15자 이름이 버튼을 덮고 카드 밖 화면 끝까지 나갔다). 16 은 예보 묶음 사이 간격과 같게 정한 값 —
 * 기준 화면은 이름이 짧아 이 끝이 보이지 않는다. 기본 내용에서는 줄이 +354 쯤에서 끝나 이 막음에 닿지 않는다.
 */
const CARD_SHADOW = `0 ${u(1)} 0 #e6e6e6, ${u(-1)} 0 0 #f3f3f3, ${u(1)} 0 0 #f3f3f3`

function WeatherShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-174 r-22 bg-white text-ink" style={{ boxShadow: CARD_SHADOW }}>
      {children}
    </div>
  )
}

export function WeatherCard() {
  const weather = useWeather()
  return (
    <Editable onEdit={openWeatherSheet} label="날씨">
      <div data-testid="more-weather">
        <WeatherShell>
          <p className="truncate px-30 pt-28.5 fs-21.5 leading-30 font-medium">{weather.region}</p>
          {/* 줄 위 = 내일 오전 글자의 줄 상자 위(+76). 그 아래로 각 요소를 잰 만큼 내린다 */}
          <div className="mt-17.5 mr-99 ml-27 flex items-start">
            <ImageSlot src={weather.now.icon} className="mt-2 h-60 w-74 shrink-0" />
            <span className="mt-4.5 ml-6 shrink-0 fs-58.5 leading-56">{weather.now.temp}°</span>
            <span className="ml-23 flex min-w-0 gap-16">
              {weather.forecasts.map((f, i) => (
                <ForecastItem key={i} forecast={f} />
              ))}
            </span>
          </div>
          <Pressable
            shape="rect"
            aria-label="현재 위치로 날씨 보기"
            className="absolute top-61 right-30 flex size-53 items-center justify-center overflow-hidden rounded-full bw-1 border-[#e0e0e0] bg-white"
          >
            <LocateIcon />
          </Pressable>
        </WeatherShell>
      </div>
    </Editable>
  )
}

function ForecastItem({ forecast }: { forecast: Forecast }) {
  return (
    <span className="flex min-w-0 flex-col items-center">
      <span className="relative left-1.5 max-w-full truncate fs-21.5 leading-21 font-medium">{forecast.label}</span>
      <span className="flex items-start">
        <ImageSlot src={forecast.icon} className="h-42 w-41 shrink-0" />
        <span className="mt-5 ml-6.5 fs-37.5 leading-40">{forecast.temp}°</span>
      </span>
    </span>
  )
}

/**
 * 불러오는 중(video1 t001)의 빈 날씨 카드: 같은 카드 모양 가운데에 안내 한 줄.
 * 잰 값(영상, ±2): 카드 31,783,660,174, 글자 중간 굵기(굵기 미확정), 줄 가운데 870.5(카드 위 + 87.5), 가운데 정렬.
 * 크기: textfit 25.0 이나 영상 번짐으로 잉크 폭이 양쪽 1 씩 넓게 잡혀(269 ↔ 번짐 뺀 약 267) 24.75 로 둔다.
 * 색은 영상에서 가장 진한 화소 #cbcbcb(영상이라 실제보다 옅거나 진할 수 있음).
 */
export function WeatherCardPlaceholder() {
  return (
    <WeatherShell>
      <p className="pt-72.5 text-center fs-24.75 leading-30 font-medium text-[#cbcbcb]">날씨정보를 수집중 입니다.</p>
    </WeatherShell>
  )
}
