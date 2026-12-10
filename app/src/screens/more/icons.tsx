/*
 * 더보기 탭에서만 쓰는 기능 아이콘(코드로 그림, COMMON 1.3). 색은 currentColor.
 * 좌표는 기준 화면의 픽셀 좌표를 그대로 viewBox 에 썼다 — 잰 값과 바로 견줄 수 있게.
 */

/**
 * pay 띠 "결제" 앞의 바코드: 네 모서리의 둥근 꺾쇠 + 가운데 세로 막대 3개.
 * more-top-page1.jpg 575,299,26,26 에서 줄마다 칠해진 비율로 잰 획의 가운데·끝(소수점까지):
 *   꺾쇠: 세로 획 가운데 x 577.4·598.6, 가로 획 가운데 y 302.4·323.7, 가로 획 끝 x 584·592.25, 세로 획 끝 y 309.1·317.2
 *         모서리 바깥 반지름 약 3.5(획 가운데 기준 2.1)
 *   막대: 가운데 x 583.1·588·592.9, y 307.7..318.3
 *   획 두께: 2.6~2.95 로 재짐 → 2.8
 * (기준의 획이 누르스름하게 보이는 것은 JPEG 색 번짐이다. 두꺼운 pay 로고는 #191919 그대로라 색은 글자와 같게 둔다.)
 */
export function BarcodeIcon() {
  return (
    <svg viewBox="575 299 26 26" className="size-26 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.8} aria-hidden="true">
      <path
        d={[
          'M577.4 309.1V304.5A2.1 2.1 0 0 1 579.5 302.4H584',
          'M592.25 302.4H596.5A2.1 2.1 0 0 1 598.6 304.5V309.1',
          'M577.4 317.2V321.6A2.1 2.1 0 0 0 579.5 323.7H584',
          'M592.25 323.7H596.5A2.1 2.1 0 0 0 598.6 321.6V317.2',
        ].join('')}
      />
      <path d="M583.1 307.7V318.3M588 307.7V318.3M592.9 307.7V318.3" />
    </svg>
  )
}

/**
 * 날씨 카드의 현재 위치 버튼 안 조준 아이콘: 원 + 원에서 안쪽으로 들어온 짧은 막대 4개.
 * more-scrolled-weather.jpg 잉크 620..647 × 1118..1145 (지름 28, 획 2). 막대는 바깥 끝에서 가운데 5.5 앞까지
 * (가운데 11 이 비어 있음: x 628.5..639.5). 가운데를 (0,0) 으로 둔 좌표다.
 */
export function LocateIcon() {
  return (
    <svg viewBox="-14 -14 28 28" className="size-28" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <circle r={13} />
      <path d="M0 -14V-5.5M0 5.5V14M-14 0H-5.5M5.5 0H14" />
    </svg>
  )
}

/**
 * 동영상 광고가 멈췄을 때(스크린샷3 #31) 그림 가운데의 재생 삼각형. 잉크 330..395 × 467..537(그림 위 +150..+220),
 * 색 #ededed 가 바탕과 상관없이 같아 불투명으로 본다. 꼭짓점이 둥글다(x 331 에서 471..532, x 335 에서 467..536
 * → 반지름 약 5 의 둥근 이음).
 */
export function PlayTriangleIcon() {
  return (
    <svg viewBox="0 0 65.5 70.5" className="h-70.5 w-65.5" fill="#ededed" stroke="#ededed" strokeWidth={10} strokeLinejoin="round" aria-hidden="true">
      <path d="M5 5V65.5L60.5 35.25Z" />
    </svg>
  )
}

/** 상품 추천 광고 아래 줄 오른쪽 꺾쇠(영상3 f2667). 잉크 650..658 × 1252..1268, 가장 진한 #919191 */
export function ListChevronIcon() {
  return (
    <svg viewBox="649 1251 11 19" className="h-19 w-11 shrink-0" fill="none" stroke="#919191" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M651 1253L657.5 1260L651 1267" />
    </svg>
  )
}
