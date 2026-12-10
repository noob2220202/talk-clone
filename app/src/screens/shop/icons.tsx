import type { SVGProps } from 'react'

/*
 * 쇼핑 탭에서만 쓰는 기능 아이콘. 기준 영상 프레임을 확대해 선의 가운데 좌표를 재서 그렸다(영상이라 ±1~2u).
 * viewBox 는 아이콘이 차지하는 상자(u) 그대로라, 크기 클래스(w-·h-)를 viewBox 와 같은 숫자로 준다.
 */
type IconProps = SVGProps<SVGSVGElement>

/**
 * ⓘ (구역 제목 옆). 25x25, #8b8b8b, 원 선 두께 2 + 안쪽 점과 세로 막대.
 * video1 t137 "오늘의 PICK" 옆 x 204..229, y 500..525 (docs/spec/crops/shop/info-icon-x8.png).
 */
export function InfoIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 25 25" fill="none" aria-hidden="true" {...props}>
      <circle cx={12.5} cy={12.5} r={11.5} stroke="currentColor" strokeWidth={2} />
      <circle cx={12.5} cy={6.6} r={1.4} fill="currentColor" />
      <rect x={11.4} y={9.5} width={2.2} height={10} rx={0.6} fill="currentColor" />
    </svg>
  )
}

/**
 * 공유(추천 딜 카드 오른쪽 아래). 위로 향한 화살표 + 아래가 막힌 쟁반, 선 두께 3.
 * video1 t140 BBQ 카드: 잉크 x 573..610, y 786..822. 화살대 x 592.5(y 787.5..809.5),
 * 화살촉 끝 (582.5, 797.5)·(602.5, 797.5), 쟁반 옆선 x 576.2·608.4(y 805..), 바닥 y 820.5.
 * viewBox 왼쪽 위 = 화면 (572, 784).
 */
export function ShareIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M20.5 3.5 V25.5" />
      <path d="M10.5 13.5 L20.5 3.5 L30.5 13.5" />
      <path d="M4.2 21 V32.5 Q4.2 36.5 8.2 36.5 H32.4 Q36.4 36.5 36.4 32.5 V21" />
    </svg>
  )
}

/**
 * 찜(빈 하트). 선만 있는 하트, 선 두께 3.
 * video1 t140 BBQ 카드: 잉크 x 647..687.5, y 787..822, 두 봉우리 사이 오목한 곳의 선 가운데 y 793.5, 아래 끝 y 819.5.
 * viewBox 왼쪽 위 = 화면 (646, 785).
 */
export function HeartOutlineIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 42 38" fill="none" stroke="currentColor" strokeWidth={3} strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M21.3 34.5 C14 28.5 2.5 21.5 2.5 12.8 C2.5 7.2 6.8 3 12 3 C16 3 19.3 5.3 21.3 8.7 C23.3 5.3 26.6 3 30.6 3 C35.8 3 40.1 7.2 40.1 12.8 C40.1 21.5 28.6 28.5 21.3 34.5 Z" />
    </svg>
  )
}

/**
 * "쿠폰 할인" 앞의 빨간 표: 둥근 사각(28x22, 반지름 3) 안에 흰 "%".
 * video1 t141 이벤트 카드 x 294..321, y 691..712 (docs/spec/crops/shop/coupon-discount-x5.png).
 * "%" 는 글자가 아니라 그림으로 그렸다(작은 원 두 개 + 빗금).
 */
export function CouponPercentIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 28 22" aria-hidden="true" {...props}>
      <rect width={28} height={22} rx={3} fill="#eb2c0a" />
      <g fill="none" stroke="#ffffff" strokeWidth={1.8}>
        <circle cx={10.2} cy={7.6} r={2.1} />
        <circle cx={17.8} cy={14.4} r={2.1} />
      </g>
      <path d="M18.4 5.4 L9.6 16.6" stroke="#ffffff" strokeWidth={1.8} strokeLinecap="round" />
    </svg>
  )
}
