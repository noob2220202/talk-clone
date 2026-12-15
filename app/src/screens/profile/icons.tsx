import { useId, type ReactNode } from 'react'
import { u } from '@/lib/u'
import { CIRCLE } from '@/screens/profile/layout'

/*
 * 프로필 화면의 아이콘(모두 재서 그린 SVG — docs/spec/profile.md 3절 표에 잉크 상자와 근거 화면을 적었다).
 * viewBox 를 기준 화면 좌표 그대로 쓴다(예: 선물 아이콘은 그 동그라미 칸 452,71,68,68). 그래서 경로 숫자가 곧 잰 값이다.
 */

type Box = readonly [number, number, number, number]

/**
 * viewBox = 기준 화면의 칸(x, y, w, h). 그 칸 크기(u)로 그린다.
 * 줄어들지 않게 한다(shrink-0): 동그라미 단추(68, 가장자리 1u → 안쪽 66)처럼 칸보다 좁은 flex 상자에 넣으면
 * 기본값(flex-shrink 1)으로는 그림이 66/68 배로 줄어 잰 좌표와 어긋난다(₩ 가로줄 554.5..591.5 → 555..591).
 */
export function BoxSvg({ box, children, className = '' }: { box: Box; children: ReactNode; className?: string }) {
  const [x, y, w, h] = box
  return (
    <svg viewBox={`${x} ${y} ${w} ${h}`} style={{ width: u(w), height: u(h) }} className={`block shrink-0 ${className}`} fill="none" aria-hidden="true">
      {children}
    </svg>
  )
}

const LINE = { stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** 동그라미 안의 ←(#19 잉크 x 40..68, y 90..117, 굵기 3.5) */
export function CircleBackIcon() {
  return (
    <BoxSvg box={[CIRCLE.back, CIRCLE.top, CIRCLE.size, CIRCLE.size]}>
      <path d="M41.5 104H67M53.5 92.5L41.5 104L53.5 115.5" strokeWidth={3.5} {...LINE} />
    </BoxSvg>
  )
}

/*
 * 선물(#19 잉크 x 470..501, y 84..125): 위에 하트, 아래 비스듬히 본 상자. 굵기 3.2.
 * 하트(끝 486.06,102.76 · 옆 ±10.22 · 둥근 윗부분 86.13 · 가운데 홈 89.06)와 상자의 꼭짓점을 #19 에 대고
 * 1배로 그린 그림과의 화소 차이가 가장 작아지게 맞춘 값이다(제곱 오차 1090 → 113).
 */
export function GiftIcon() {
  return (
    <BoxSvg box={[CIRCLE.gift, CIRCLE.top, CIRCLE.size, CIRCLE.size]}>
      <path
        d="M486.06 102.76C484.14 101.42 475.84 97.75 475.84 91.67C475.84 88.77 478.07 86.13 480.67 86.13C483.07 86.13 485.06 86.76 486.06 89.06C487.06 86.76 489.05 86.13 491.45 86.13C494.05 86.13 496.28 88.77 496.28 91.67C496.28 97.75 487.98 101.42 486.06 102.76Z"
        strokeWidth={3.2}
        {...LINE}
      />
      <path
        d="M479 98.16L471.78 102.93L486.06 111.16L500.34 102.93L493.12 98.16M471.78 102.93V116.75L486.06 124.84L500.34 116.75V102.93M486.06 111.16V124.84"
        strokeWidth={3.2}
        {...LINE}
      />
    </BoxSvg>
  )
}

/**
 * ₩(#19 잉크 x 554..591, y 93..117): W 굵기 3.625(위 끝 95.07, 골 117.79 · 118.04, 가운데 꼭대기 96.39) + 가로줄 하나(y 102.75, x 554.59..591.44, 굵기 3.425).
 * W 의 아래 꼭짓점(골) 둘은 비스듬히 잘린 꼴이다(#19 의 골 맨 아랫줄이 둘 다 2화소 폭으로 평평) — 둥글게 이으면 골이 1화소 더 내려간다(잉크 끝 118).
 * 그래서 W 를 가운데 꼭대기에서 나눈 V 두 개로 그려 골은 bevel, 꼭대기 · 위 끝은 둥근 끝으로 한다.
 * #19 에 앱과 같은 브라우저(Edge 1배)로 그려 맞춘 값. 획 색 = 기준의 흰색 #f4f7f9 로 견준 제곱 오차: 고치기 전 124, 둥근 골로 다시 맞춰도 96, 잘린 골 55
 */
export function WonIcon() {
  return (
    <BoxSvg box={[CIRCLE.won, CIRCLE.top, CIRCLE.size, CIRCLE.size]}>
      <g strokeWidth={3.625} {...LINE} strokeLinejoin="bevel">
        <path d="M558.63 95.07L566.12 117.79L573.09 96.39" />
        <path d="M573.09 96.39L580.35 118.04L587.38 95.07" />
      </g>
      <path d="M554.59 102.75H591.44" stroke="currentColor" strokeWidth={3.425} />
    </BoxSvg>
  )
}

/** ⋮(#19 · #04 점 폭 6.2, 가운데 x 660.0(656 · 663 이 같은 정도로 옅다) · y 92 / 104.5 / 117) */
export function MoreIcon() {
  return (
    <BoxSvg box={[CIRCLE.more, CIRCLE.top, CIRCLE.size, CIRCLE.size]}>
      {[92, 104.5, 117].map((y) => (
        <circle key={y} cx={660} cy={y} r={3} fill="currentColor" />
      ))}
    </BoxSvg>
  )
}

/** 선 ←(접힌 머리줄 #21 잉크 x 35..69 · 프로필 편집 #05 x 36..70, y 88..120, 굵기 3.3). 칸 20,72,64,64 */
export function LineBackIcon() {
  return (
    <BoxSvg box={[20, 72, 64, 64]}>
      <path d="M36.5 104.5H68.3M52.5 89.5L36.5 104.5L52.5 119.5" strokeWidth={3.3} {...LINE} />
    </BoxSvg>
  )
}

/*
 * 수화기·영상 아이콘은 접힌 머리줄(#21)에서 맞춘 꼴을 단추 상자(#19)에서는 줄여 쓴다. 획 굵기는 크기에 비례하지 않아(#21 3.75 · #19 수화기 2.475 · 영상 2.8)
 * 화면 u 로 따로 받는다(scale = 접힌 머리줄 대비 배율).
 * 수화기: #21 잉크 x 570..609, y 86..124. 점 13개를 지나는 닫힌 곡선(Catmull-Rom → 3차 곡선)을 #21 에 대고 맞춘 것(제곱 오차 2993 → 79),
 *   좌표는 칸 570,86 기준. #19 에서는 0.796배 · 획 2.475(제곱 오차 147).
 */
export const PHONE =
  'M8.11 2.51C6.36 4.14 1.97 8.44 2.54 12.94C3.11 17.44 7.34 25.43 11.52 29.5C15.71 33.57 23.35 37.01 27.66 37.38C31.98 37.74 35.92 33.42 37.42 31.69C38.93 29.95 37.83 28.52 36.67 26.96C35.51 25.41 32.07 23.23 30.47 22.35C28.86 21.47 28.2 21.29 27.04 21.7C25.87 22.11 25.4 25.61 23.47 24.84C21.54 24.07 16.29 19.17 15.45 17.08C14.61 14.98 18.16 13.65 18.44 12.28C18.72 10.9 18.03 10.37 17.13 8.85C16.22 7.33 14.49 4.21 12.99 3.15C11.49 2.09 9.85 0.88 8.11 2.51Z'

export function PhoneIcon({ scale, stroke }: { scale: number; stroke: number }) {
  return (
    <svg viewBox="0 0 40 40" style={{ width: u(40 * scale), height: u(40 * scale) }} className="block" fill="none" aria-hidden="true">
      <path d={PHONE} strokeWidth={stroke / scale} {...LINE} />
    </svg>
  )
}

/**
 * 영상: 둥근 네모 + 왼쪽을 가리키는 세모(#21 잉크 x 645..685, y 93.5..120.8 — 93 · 120 줄은 걸친 정도로 읽음). 좌표는 칸 645,93 기준.
 * #21 에 맞춘 값: 네모 647.38,95.41 · 23.77x23.47 · 모서리 1.375(바깥 3.2), 세모 오른 변 x 684.08 · y 95.32..119.06,
 *   꼭짓점 674.34,106.47 — 꼭짓점은 두 변의 24.4% 자리부터 Q 곡선으로 둥글렸다(뾰족하면 #21 보다 0.8 왼쪽까지 잉크가 나간다). 획 3.75.
 *   제곱 오차: 처음 그림 3192 → 뾰족한 세모 187 → 둥근 꼭짓점 107.
 * #19 에서는 0.836배 · 획 2.8(제곱 오차 67).
 */
export function VideoIcon({ scale, stroke }: { scale: number; stroke: number }) {
  return (
    <svg viewBox="0 0 42 30" style={{ width: u(42 * scale), height: u(30 * scale) }} className="block" fill="none" aria-hidden="true">
      <rect x={2.38} y={2.41} width={23.77} height={23.47} rx={1.375} stroke="currentColor" strokeWidth={stroke / scale} />
      <path d="M39.08 2.32V26.06L31.72 16.54Q29.34 13.47 31.72 10.75Z" strokeWidth={stroke / scale} {...LINE} />
    </svg>
  )
}

/**
 * 네 갈래 반짝이(#04 "AI 프로필 꾸미기" 앞, 잉크 x 247..276, y 855..884, 굵기 2.5).
 * 갈래 끝은 반지름 2.55 의 반원, 옆선은 끝에서 축 방향으로 나가 가운데 쪽으로 휘는 3차 곡선(조절점 = 갈래 길이의 0.325).
 * 가운데 261.9,869.85 · 가로 반지름 13.19 · 세로 13.25 — #04 에 맞춘 값(제곱 오차 1477 → 133).
 * 칸 높이를 33 으로 둔 까닭: 단추 상자 첫 줄(828..913, 가운데 870.5)에 가운데 맞춤하면 윗변이 854 로 정수가 된다.
 * 32 면 854.5 가 되는데, 브라우저가 svg 를 화소 경계로 붙여(855) 0.5 아래로 그렸다.
 */
export function SparkleIcon() {
  return (
    <BoxSvg box={[246, 854, 32, 33]}>
      <path
        d="M259.36 859.14A2.55 2.55 0 0 1 264.46 859.14C264.46 862.62 269.09 867.29 272.54 867.29A2.55 2.55 0 0 1 272.54 872.39C269.09 872.39 264.46 877.07 264.46 880.54A2.55 2.55 0 0 1 259.36 880.54C259.36 877.07 254.73 872.39 251.27 872.39A2.55 2.55 0 0 1 251.27 867.29C254.73 867.29 259.36 862.62 259.36 859.14Z"
        strokeWidth={2.5}
        {...LINE}
      />
    </BoxSvg>
  )
}

/** 말풍선(#04 "나와의 채팅" 앞, 잉크 x 108..137, y 943..972, 굵기 2.5) */
export function ChatBubbleIcon() {
  return (
    <BoxSvg box={[105, 940, 36, 36]}>
      <path d="M121 966.6A13.3 10.8 0 1 0 114.6 964.6L114 972Z" strokeWidth={2.5} {...LINE} />
    </BoxSvg>
  )
}

/** 네모 안 +(#04 "새 게시물" 앞, 잉크 x 451..482, y 942..973): 네모 29.5 · 모서리 5.66 · 획 2.55, + 가운데 467,958 · 팔 6.03 · 획 2.475. #04 에 맞춘 값(제곱 오차 388 → 10) */
export function PlusSquareIcon() {
  return (
    <BoxSvg box={[449, 940, 36, 36]}>
      <rect x={452.25} y={943.25} width={29.5} height={29.5} rx={5.66} stroke="currentColor" strokeWidth={2.55} />
      <path d="M460.97 958H473.03M467 951.97V964.03" strokeWidth={2.475} {...LINE} />
    </BoxSvg>
  )
}

/** 자물쇠(#04 아래 띠, 잉크 x 172..192, y 1518..1545, 굵기 2.2) */
export function LockIcon() {
  return (
    <BoxSvg box={[170, 1516, 24, 31]}>
      <path d="M176.5 1528V1524.5C176.5 1521.2 179 1519.2 182 1519.2C185 1519.2 187.5 1521.2 187.5 1524.5V1528" strokeWidth={2.2} {...LINE} />
      <rect x={173.1} y={1528.1} width={17.8} height={16.3} rx={2.4} stroke="currentColor" strokeWidth={2.2} />
      <rect x={180.9} y={1535} width={2.2} height={5} fill="currentColor" />
    </BoxSvg>
  )
}

/**
 * 겹친 사진 두 장(#04 빈 상태, 잉크 x 316..408, y 1148..1233). 뒷장(기울어진 파랑) + 앞장(하늘색, 해·산).
 * 색은 #04 에서 찍은 값: 앞장 #9fecfe→#6ed3ff, 해 #ffe868→#fed53d, 산 #28d17e→#06b78b, 뒷장 #64b8d2·#52a6ca.
 * 앞장 자리는 #04 의 네 변(채널별 반값 자리)에서 맞췄다: 위 변 x 365.5 → y 1154.65, 385.5 → 1156.41 / 왼 변 y 1165.5 → x 329.89, 1195.5 → 327.22 /
 *   오른 변 y 1175.5 → 401.59, 1195.5 → 399.83 / 아래 변 x 340.5 → 1226.58, 380.5 → 1229.22 → 가운데 364,1191.3 · 72.3×73 · 시계 방향 4.6°.
 * 해: 가운데 380.7,1177.7 · 반지름 9.2(가로·세로 지름 18.3 · 18.4).
 * 산 윗선: x 332.5 · 340.5 · 350.5 · 360.5 · 370.5 · 385.5 · 395.5 → y 1195.6 · 1189.1 · 1183.6 · 1190.0 · 1200.9 · 1197.2 · 1201.6
 *   (골짜기: y 1200.5 에서 x 370.3..379.4 가 하늘).
 */
export function PictureStackIcon() {
  const id = useId()
  return (
    <BoxSvg box={[306, 1140, 104, 100]}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a2edff" />
          <stop offset="1" stopColor="#6ed2ff" />
        </linearGradient>
        <linearGradient id={`${id}-sun`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe868" />
          <stop offset="1" stopColor="#fed53d" />
        </linearGradient>
        <linearGradient id={`${id}-hill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2ad27e" />
          <stop offset="1" stopColor="#05b58c" />
        </linearGradient>
        <clipPath id={`${id}-card`}>
          <rect x={327.85} y={1154.8} width={72.3} height={73} rx={11} transform="rotate(4.6 364 1191.3)" />
        </clipPath>
      </defs>
      {/* 뒷장: 왼 변 y 1190.5 → x 319.62, 1210.5 → 323.62(기울기 0.2 = 11.3°) · 위 변 x 360.5 → 1152.0, 370.5 → 1150.10 · 모서리 h1160.5 322.64 · v380.5 1151.37 → 반지름 14~16 */}
      <rect x={320.35} y={1153.46} width={74} height={74} rx={15} fill="#5eb2d2" transform="rotate(-11.3 357.35 1190.46)" />
      <g clipPath={`url(#${id}-card)`}>
        <rect x={320} y={1150} width={90} height={90} fill={`url(#${id}-sky)`} />
        <circle cx={380.7} cy={1177.7} r={9.2} fill={`url(#${id}-sun)`} />
        <path
          d="M316 1209L345.2 1185.3C348.3 1183 353.2 1182.9 356.2 1185.6L371 1201.3Q374.1 1204.9 377.3 1201.9L380.5 1199.6C383.5 1197.8 385.5 1196.9 387.6 1196.9C389.6 1196.9 391.3 1197.6 393 1199.4L412 1216V1240H316Z"
          fill={`url(#${id}-hill)`}
        />
      </g>
    </BoxSvg>
  )
}
