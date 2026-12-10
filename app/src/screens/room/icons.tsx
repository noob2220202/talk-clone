/*
 * 채팅방 기능 아이콘. 기준 영상 프레임을 확대해 따라 그렸다(docs/spec/crops/room/*.png, 명세 6절).
 * 각 아이콘의 viewBox 는 "그 아이콘이 들어가는 버튼 상자"의 크기(u)이고, 좌표는 화면 좌표에서 상자 왼쪽 위를 뺀 값이다.
 * 그래서 숫자를 기준 화면의 잰 값과 바로 견줄 수 있다. 색은 currentColor(부모의 글자색)를 따른다.
 */
import type { ReactNode } from 'react'
import { u } from '@/lib/u'

function Svg({ box = 0, w = box, h = box, children }: { box?: number; w?: number; h?: number; children: ReactNode }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${w} ${h}`}
      className="pointer-events-none block"
      style={{ width: u(w), height: u(h) }}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

/** 뒤로: 상자 14.5,65.5,76,76. 화살촉 끝 (37.5,104.5), 가로 획 끝 67.5, 날개 끝 (51.5,90)·(51.5,119), 두께 3.5 */
export function BackIcon() {
  return (
    <Svg box={76}>
      <path d="M53 39H23M37 24.5 23 39l14 14.5" strokeWidth={3.5} />
    </Svg>
  )
}

/** 검색: 상자 474.5,65.5,76 (상단바 버튼 상자는 모두 위 65.5). 고리 가운데 (509.25,100.25) 반지름 13.25, 손잡이 끝 (527.5,119.5) */
export function SearchIcon() {
  return (
    <Svg box={76}>
      <circle cx={34.75} cy={34.75} r={13.25} strokeWidth={3.75} />
      <path d="M44.2 44.2 53 53" strokeWidth={3.75} />
    </Svg>
  )
}

/**
 * 통화: 상자 550,65.5,76. 수화기 외곽선(잉크 569..607 × 84..122, 두께 약 3.5).
 * 모양은 24 칸 격자의 수화기 외곽선을 1.75 배로 키워 기준 잉크 상자에 맞췄다.
 */
export function CallIcon() {
  return (
    <Svg box={76}>
      <path
        transform="translate(18.25 15.75) scale(1.75)"
        strokeWidth={2}
        d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
      />
    </Svg>
  )
}

/** 메뉴: 상자 626,65.5,76. 가로줄 648..680, 줄 가운데 y 90.25 · 103.25 · 116.25, 두께 3 */
export function MenuIcon() {
  return (
    <Svg box={76}>
      <path d="M22 24.75h32M22 37.75h32M22 50.75h32" strokeWidth={3} />
    </Svg>
  )
}

/** 첨부(+): 흰 원 35.5,1479,59. 잉크 51.5..77.5 × 1494.5..1520.5, 두께 3 */
export function PlusIcon() {
  return (
    <Svg box={59}>
      <path d="M17.5 28.5h23M29 17v23" strokeWidth={3} />
    </Svg>
  )
}

/** 이모티콘: 회색 원 558.5,1487,43. 눈 두 개 · 가운데 꺾인 획 · 웃는 입(잉크 567..594 × 1499..1521) */
export function SmileIcon() {
  return (
    <Svg box={43}>
      <ellipse cx={11.5} cy={15} rx={1.6} ry={2.6} fill="currentColor" strokeWidth={1} />
      <ellipse cx={32.5} cy={15} rx={1.6} ry={2.6} fill="currentColor" strokeWidth={1} />
      <path d="M23 16.5 18.5 20l4.5 3.5" strokeWidth={2.5} />
      <path d="M9.5 26.5q12 12.5 24.5 0" strokeWidth={3} />
    </Svg>
  )
}

/** #: 흰 원 626.5,1479,59. 기울어진 세로획(가운데 x 649.3 · 660.6) + 가로획(y 1501.5 · 1512.75), 두께 약 2.75 */
export function HashIcon() {
  return (
    <Svg box={59}>
      <path d="M24.5 17.5 21 41.5M36 17.5l-3.5 24M19 22.5h23M17 33.75h23" strokeWidth={2.75} />
    </Svg>
  )
}

/** 맨 아래로: 흰 원 630.5,1377,70. 꺾쇠 (649.5,1406)→꼭짓점 (663.5,1420.5)→(678.5,1406), 두께 3 */
export function ChevronDownIcon() {
  return (
    <Svg box={70}>
      <path d="m19 29 14.5 14.5L48 29" strokeWidth={3} />
    </Svg>
  )
}

/** 전체보기 꺾쇠 ">": 잉크 559..571 × 422..443 (12 x 21), 두께 약 2 */
export function ChevronRightIcon() {
  return (
    <Svg w={12} h={21}>
      <path d="m1 1 10 9.5L1 20" strokeWidth={2} />
    </Svg>
  )
}

/** 날짜 구분 줄의 꺾쇠 ">": 잉크 9 x 14 (video1 t121 475..483 × 197..210), 두께 약 2 */
export function DividerChevronIcon() {
  return (
    <Svg w={9} h={14}>
      <path d="m1 1 7 6-7 6" strokeWidth={2} />
    </Svg>
  )
}

/** 공감 더하기: 원 지름 50(184.1..234.1 × 1389.9..1439.9) 안 가운데, 잉크 22 x 22 (198..219 × 1404..1425), 두께 2.5 */
export function ReactionPlusIcon() {
  return (
    <Svg box={50}>
      <path d="M15.25 25h18.5M24.5 15.75v18.5" strokeWidth={2.5} />
    </Svg>
  )
}

/** 공감한 사람: 원 지름 50 안 가운데(잉크 254..279 × 1402..1426). 머리 원 + 아래가 열린 어깨 곡선 */
export function PersonIcon() {
  return (
    <Svg box={50}>
      <circle cx={24.5} cy={19} r={4.75} strokeWidth={2.5} />
      <path d="M13.75 36.5a11.25 8.75 0 0 1 22.5 0" strokeWidth={2.5} />
    </Svg>
  )
}

/** 답장 표시: 노란 원 535,408,44 안의 꺾인 화살표 ↳ (잉크 548..567 × 418..440), 두께 약 3.5 */
export function ReplyArrowIcon() {
  return (
    <Svg box={44}>
      <path d="M15 12.5V20q0 5 5 5h10.5M25 19.5l5.5 5.5-5.5 5.5" strokeWidth={3.25} />
    </Svg>
  )
}

/** 공유: 원 255,969,56 안. 위 화살표(끝 282,984) + 아래가 막힌 쟁반(273..291 × 994..1006), 두께 약 2.75 */
export function ShareIcon() {
  return (
    <Svg box={56}>
      <path d="M27 31V15.5M21 21.5l6-6 6 6" strokeWidth={2.75} />
      <path d="M18 25.5V34q0 3 3 3h12q3 0 3-3v-8.5" strokeWidth={2.75} />
    </Svg>
  )
}
