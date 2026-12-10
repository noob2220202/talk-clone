import { useId } from 'react'
import { u } from '@/lib/u'
import { BoxSvg } from '@/screens/profile/icons'

/*
 * 송금 금액 입력(video3 k029, f1179)의 아이콘. 영상(480x1066)에서 잰 값이라 ±2u. viewBox = 기준 화면 좌표.
 * pay 로고는 스크린샷 #27(더보기 pay 띠)의 "말풍선 + pay" 와 같은 모양이다(#27 x 64..137, y 302..326 → 이 화면 x 316..403, y 82..109).
 * #27 의 로고는 노란 띠 위에 1배로만 있어 잘라 쓰면 바탕이 노랗고 키우면 흐려진다 → #27 의 모양을 재서 SVG 로 그렸다(PayLogo).
 */

const LINE = { stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** ←(잉크 x 23..61, y 78..109, 굵기 2.8) */
export function PayBackIcon() {
  return (
    <BoxSvg box={[16, 70, 52, 48]}>
      <path d="M24.5 93.5H59.5M38.5 79.5L24.5 93.5L38.5 107.5" strokeWidth={2.8} {...LINE} />
    </BoxSvg>
  )
}

/**
 * 말풍선 + pay(k029 f1179 잉크 x 316..403, y 82..109, 색 #040a10).
 * 모양은 스크린샷 #27(더보기 pay 띠, 선명)의 글자 꼴을 매끈한 조각으로 나눈 것이다(전에는 #27 등고선을 줄인 꺾은선이라 크게 보면 들쭉날쭉했다):
 *   말풍선 = 타원 + 왼쪽 아래 꼬리.
 *   p = 기둥(윗변 82.9) + 오른쪽 반 타원 고리(윗변 82.3, 기둥 쪽 윗모서리는 둥글게) — #27 · f1179 둘 다 기둥 윗변이 고리보다 낮다.
 *   a = 오른쪽 기둥 + 위 아치(기둥과 같은 굵기 4.68 의 획) + 왼쪽 아래 고리(가운데 구멍). 고리와 기둥의 아래가 만나는 곳에
 *       홈(꼭짓점 377.58,99.75)이 있다 — #27 맨 아래 줄의 밝은 칸, f1179 가장자리 377.5,99.9.
 *   y = 꼭짓점 여덟(모서리는 조금씩 둥글게) + 꼬리 아래 곡선.
 * 크기·자리: 말풍선 · p · a 는 f1179(720 으로 키운 것)에 대고 번짐 0.7 을 준 1배 그림과의 화소 차이가 가장 작아지게,
 *   y 는 f1179 의 가장자리 자리(가로 · 세로 줄 43개에서 밝기 반값을 지나는 곳)에 바로 맞췄다.
 * 맞춘 결과(f1179 가장자리 점 456개마다 앱 캡처의 가장 가까운 가장자리까지 거리): 가운데 0.15 · 95% 0.54 · 최대 0.84(a 아치 안쪽 371,86.5).
 *   전 그림은 가운데 0.28 · 95% 0.67 · 최대 1.14. k029 는 영상이라 획이 번져 보인다 — 번짐은 따라 그리지 않았다.
 *   #27 의 로고는 노란 띠 위 1배라 잘라 쓰지 않았다.
 */
export function PayLogo() {
  return (
    <BoxSvg box={[310, 76, 100, 36]}>
      <g fill="currentColor">
        <ellipse cx={328.31} cy={92.05} rx={12.96} ry={10.35} />
        <path d="M323.34 100.39L320.91 101.24Q319.22 102.92 319.28 105.25L319.54 106.83Q322.28 105.46 324.5 103.56L328.61 101.66Z" />
        <path d="M347.71 82.9H352.89V108.58H347.71Z" />
        <path fillRule="evenodd" d="M352.2 83.4Q352.9 82.3 354.6 82.3H357.75A7.06 9.51 0 0 1 357.75 101.32H352.2ZM352.89 85.95H356.25A3.23 5.95 0 0 1 356.25 97.85H352.89Z" />
        <path d="M377.58 88.21H382.25V101.23H379.15L377.58 99.75Z" />
        <path fillRule="evenodd" d="M379.92 89.73H372.33C369.22 89.73 366.7 92.3 366.7 95.48C366.7 99.79 368.11 101.23 372.33 101.23H376.25Q377.25 101.05 377.58 99.75H379.92ZM377.58 93.22H373.9A2.68 2.23 0 0 0 373.9 97.67H377.58Z" />
        <path d="M386.3 87.68Q384.59 83.21 385.84 83.05L389.44 82.61Q389.79 82.56 390.09 83.5L393.65 94.82Q394.08 96.18 394.53 94.77L398.31 82.86Q398.57 82.02 398.86 82.11L402.82 83.46Q403.31 83.62 402.49 85.78L397.5 98.86Q395.33 104.55 393.66 106.59Q389.18 112.06 388.07 106.29L391.08 102.56Q391.71 101.79 390.49 98.6Z" />
      </g>
      <path d="M369.42 86.36A5.61 5.01 0 0 1 379.92 88.81" stroke="currentColor" strokeWidth={4.68} />
    </BoxSvg>
  )
}

/** ⓘ(잉크 x 660..697, y 75..112: 원 굵기 2.5, 점 · 세로줄) */
export function InfoIcon() {
  return (
    <BoxSvg box={[658, 73, 42, 42]}>
      <circle cx={678.5} cy={93.5} r={17.5} stroke="currentColor" strokeWidth={2.5} />
      <circle cx={678.5} cy={86.6} r={1.8} fill="currentColor" />
      <path d="M678.5 91.6V102.6" stroke="currentColor" strokeWidth={2.8} />
    </BoxSvg>
  )
}

/** 파란 방패 + 흰 체크(잉크 x 381..403, y 316..343, #0a84f0 — f1179 #007de4·#098af8) */
export function CheckBadge() {
  return (
    <BoxSvg box={[379, 314, 26, 31]}>
      <path d="M392 316L403 320.5V329C403 336 398 341 392 343.5C386 341 381 336 381 329V320.5Z" fill="#0a84f0" />
      <path d="M386.2 329.4L390.2 333L397.4 325.6" stroke="#ffffff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </BoxSvg>
  )
}

/** 숫자판 ←(잉크 x 566..603, y 1343..1376, 굵기 3) */
export function BackspaceIcon() {
  return (
    <BoxSvg box={[560, 1338, 48, 44]}>
      <path d="M567.5 1359.8H602M580.5 1345L567.5 1359.8L580.5 1374.6" strokeWidth={3} {...LINE} />
    </BoxSvg>
  )
}

/** 초타원 테두리(프로필 그림과 같은 꼴, n = 2.5) — 0..size 좌표 */
function superellipsePath(size: number, n = 2.5, points = 72): string {
  const half = size / 2
  const out: string[] = []
  for (let i = 0; i < points; i++) {
    const t = (i / points) * Math.PI * 2
    const c = Math.cos(t)
    const s = Math.sin(t)
    out.push(`${(half + half * Math.sign(c) * Math.abs(c) ** (2 / n)).toFixed(2)},${(half + half * Math.sign(s) * Math.abs(s) ** (2 / n)).toFixed(2)}`)
  }
  return `M${out.join('L')}Z`
}
const AVATAR_SHAPE = superellipsePath(74)

/**
 * 받는 사람 그림(x 324..397, y 230..303 = 74). 카카오톡 프로필의 민트 기본 그림이 아니라 회색 기본 그림이었다
 * (바탕 #b1b6b9, 머리 지름 23 가운데 y 258.5, 몸은 279 부터 아래 끝까지 #eaeff3). 사진이 있는 친구일 때의 모습은 기준에 없다(미확인) → 늘 이 그림.
 */
export function GrayDefaultAvatar() {
  const id = useId()
  return (
    <svg viewBox="0 0 74 74" style={{ width: u(74), height: u(74) }} className="block" aria-hidden="true">
      <defs>
        <clipPath id={`${id}-shape`}>
          <path d={AVATAR_SHAPE} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-shape)`}>
        <rect width={74} height={74} fill="#b2b6ba" />
        <circle cx={36.5} cy={28.5} r={11.5} fill="#e6edf3" />
        <path d="M14 76C14 60 24 49 36.5 49C49 49 59 60 59 76Z" fill="#eaeff3" />
      </g>
    </svg>
  )
}
