import type { SVGProps } from "react";

/*
 * 쇼핑 탭에서만 쓰는 기능 아이콘. 기준 영상 프레임을 확대해 선의 가운데 좌표를 재서 그렸다(영상이라 ±1~2u).
 * viewBox 는 아이콘이 차지하는 상자(u) 그대로라, 크기 클래스(w-·h-)를 viewBox 와 같은 숫자로 준다.
 */
type IconProps = SVGProps<SVGSVGElement>;

/**
 * ⓘ (구역 제목 옆). 26x26, #8b8b8b. 스크린샷3 #23 "오늘의 PICK" 옆 잉크 x 203..228.5 · y 499..524:
 * 원 선 가운데 반지름 11.35·두께 1.8, 점 가운데 y 506.6(지름 2.4), 막대 y 510..517.5(폭 2). viewBox 왼쪽 위 = 화면 (202.65, 498.65).
 */
export function InfoIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 26 26" fill="none" aria-hidden="true" {...props}>
      <circle
        cx={13}
        cy={13}
        r={11.35}
        stroke="currentColor"
        strokeWidth={1.8}
      />
      <circle cx={13} cy={7.95} r={1.2} fill="currentColor" />
      <rect x={12} y={11.35} width={2} height={7.5} rx={0.5} fill="currentColor" />
    </svg>
  );
}

/**
 * 공유(추천 딜 카드 오른쪽 아래). 위로 향한 화살표 + 아래가 막힌 쟁반, 선 두께 3.
 * video1 t140 BBQ 카드: 잉크 x 573..610, y 786..822. 화살대 x 592.5(y 787.5..809.5),
 * 화살촉 끝 (582.5, 797.5)·(602.5, 797.5), 쟁반 옆선 x 576.2·608.4(y 805..), 바닥 y 820.5.
 * viewBox 왼쪽 위 = 화면 (572, 784).
 */
export function ShareIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M20.5 3.5 V25.5" />
      <path d="M10.5 13.5 L20.5 3.5 L30.5 13.5" />
      <path d="M4.2 21 V32.5 Q4.2 36.5 8.2 36.5 H32.4 Q36.4 36.5 36.4 32.5 V21" />
    </svg>
  );
}

/**
 * 찜(빈 하트). 선만 있는 하트, 선 두께 3.
 * video1 t140 BBQ 카드: 잉크 x 647..687.5, y 787..822, 두 봉우리 사이 오목한 곳의 선 가운데 y 793.5, 아래 끝 y 819.5.
 * viewBox 왼쪽 위 = 화면 (646, 785).
 */
export function HeartOutlineIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 42 38"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M21.3 34.5 C14 28.5 2.5 21.5 2.5 12.8 C2.5 7.2 6.8 3 12 3 C16 3 19.3 5.3 21.3 8.7 C23.3 5.3 26.6 3 30.6 3 C35.8 3 40.1 7.2 40.1 12.8 C40.1 21.5 28.6 28.5 21.3 34.5 Z" />
    </svg>
  );
}

/**
 * "쿠폰 할인" 앞의 빨간 표: 둥근 사각(28x22, 반지름 3) 안에 흰 "%".
 * video1 t141 이벤트 카드 x 294..321, y 691..712 (docs/spec/crops/shop/coupon-discount-x5.png).
 * "%" 는 글자가 아니라 그림으로 그렸다(작은 원 두 개 + 빗금). 폭은 스크린샷3 #25 의 표 잉크 279..304 × 742..763 에 맞춰 26.
 */
export function CouponPercentIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 26 22" aria-hidden="true" {...props}>
      <rect width={26} height={22} rx={3} fill="#ec2305" />
      <g fill="none" stroke="#ffffff" strokeWidth={1.8}>
        <circle cx={9.2} cy={7.6} r={2.1} />
        <circle cx={16.8} cy={14.4} r={2.1} />
      </g>
      <path
        d="M17.4 5.4 L8.6 16.6"
        stroke="#ffffff"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * 공유 단추가 바뀌는 동전(영상3 f1808·f1824 도가니, 480p 라 ±2): 지름 44(앞을 볼 때 잉크 41x44), 바탕 #fbd324,
 * 가운데 "₩" #f69c01. 둘레는 바탕보다 조금 짙은 고리(f1808 확대에서 보임 — 굵기는 재지 못해 1.5).
 */
export function ShareCoinIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true" {...props}>
      <circle cx="22" cy="22" r="22" fill="#fbd324" />
      <circle cx="22" cy="22" r="18.75" fill="none" stroke="#f6c21b" strokeWidth={1.5} />
      {/* ₩: 두 V 를 이은 W 와 가로줄 둘(f1808 잉크 x 583..599 · y 1372..1390 → 상자 16x18) */}
      <path
        d="M14 13.5 L17.6 30 L22 18 L26.4 30 L30 13.5 M12.5 20.25 H31.5 M13.5 24.5 H30.5"
        fill="none"
        stroke="#f69c01"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 내일출발 꼬리표 앞 초록 번개(영상3 f2007 헤드스파: 잉크 x 44..58 · y 878..900, 위 연두 → 아래 민트). viewBox 왼쪽 위 = 화면 (43.5, 877.5) */
export function BoltIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 24" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="shop-bolt" x1="0" y1="1.5" x2="0" y2="23.5" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#b6ec3c" />
          <stop offset="1" stopColor="#3fdf9f" />
        </linearGradient>
      </defs>
      <path d="M6 1.5 H14 L10 10 H15.5 L2.5 23.5 L6 14 H1 Z" fill="url(#shop-bolt)" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * 재생 단추 안 흰 세모(스크린샷3 #26 다섯째 카드). 세로줄마다 흰 부분을 잼:
 *   x 349 → 1419..1453 · 350 → 1418..1453 · 355 → 1421..1451 · 365 → 1427..1445 · 375 → 1432..1440 · 380 → 1435..1437.
 *   → 모서리가 뾰족하다면 왼쪽 변 x 348.5(높이 37.5, 가운데 y 1436)와 꼭짓점 x 383.2 인 세모. 꼭짓점은 381 에서 끝나 모서리가 둥글다(반지름 약 2).
 * 세모를 안쪽으로 2 줄인 다음 두께 4 의 둥근 이음 선으로 감싸 모서리를 반지름 2 로 둥글린다. viewBox 왼쪽 위 = 화면 (348.5, 1417.25), 33x37.5.
 */
export function PlayTriangleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 33 37.5" aria-hidden="true" {...props}>
      <path
        d="M2 3.36 L2 34.14 L30.49 18.75 Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth={4}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** "더보기" 뒤 꺾쇠(스크린샷3 #23: 잉크 327..334 × 289..303, 8x15). 선 두께 2, currentColor */
export function ChevronRightIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 8 15"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M1 1 L7 7.5 L1 14" />
    </svg>
  );
}

/**
 * Today's Brand 쿠폰 띠 오른쪽 내려받기 표(영상3 f1672, 480p 라 모양 ±2). 흰 화살표 + 아래 가로줄, 선 두께 2.6.
 * f1672 잉크 x 637..660 · y 806..832: 화살대 x 648.5(808..825.5), 화살촉 끝 (641, 818.5)·(656, 818.5) → 꼭지 (648.5, 826),
 * 가로줄 x 637.5..659.5 · y 830.5. viewBox 왼쪽 위 = 화면 (636, 805), 26x28.
 */
export function DownloadIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 26 28"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M12.5 3.5 V20.5 M5 13.5 L12.5 21 L20 13.5 M2.8 25.5 H22.2" />
    </svg>
  );
}

/**
 * 찜한 상품 사진 위의 분홍 하트(스크린샷3 #23: 잉크 x 461.5..481.5 · y 389.5..407.5, 채움 #ff3b69, 흰 테두리 약 1.2).
 * viewBox 왼쪽 위 = 화면 (461.5, 389.5). 위 가운데 홈은 y 3, 아래 끝은 y 17.
 */
export function WishHeartIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 20 18" aria-hidden="true" {...props}>
      <path
        d="M10 17 C8.6 15.8 1 10.6 1 5.6 C1 3 3 1 5.5 1 C7.4 1 9 1.9 10 3 C11 1.9 12.6 1 14.5 1 C17 1 19 3 19 5.6 C19 10.6 11.4 15.8 10 17 Z"
        fill="#ff3b69"
        stroke="#ffffff"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </svg>
  );
}
