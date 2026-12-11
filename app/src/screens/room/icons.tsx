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
 * 통화: 상자 550,65.5,76(단추 가운데 588 — 검색·메뉴와 간격 75.5~76). 수화기 외곽선, 두께 약 3.5.
 * 모양은 24 칸 격자의 수화기 외곽선을 1.75 배로 키운 것이라 #15 의 수화기와 꼴이 조금 다르다(귀 쪽 끝이 #15 는 둥글고 이것은 평평함).
 * 자리는 잉크 무게 중심으로 맞춘다: #11~#15(같은 상단바) 586.71,105.30. 전 자리(translate 18.25 15.75)는 588.00,104.05 로
 * 오른쪽 1.3 · 위 1.25 어긋나 있었다(검수 2026-12-11) → 그만큼 옮김. 잉크 상자는 #15 569.8..607.2 × 84.9..122.1(부분 덮임 보간).
 */
export function CallIcon() {
  return (
    <Svg box={76}>
      <path
        transform="translate(16.95 17) scale(1.75)"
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

/** 첨부(+): 흰 원 34.5,1477.5,60(screenshots3 #15). 잉크 51..78 × 1494..1521(28), 두께 3 */
export function PlusIcon() {
  return (
    <Svg box={60}>
      <path d="M17.5 30h25M30 17.5v25" strokeWidth={3} />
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

/**
 * #: 흰 원 625.5,1477.5,60(screenshots3 #16 의 원 626..685 × 1478..1537). 기울어진 세로획(가운데 x 650 · 661.5 — #16 y 1507)
 * + 가로획(y 1501.5 · 1512.75), 두께 약 2.75
 */
export function HashIcon() {
  return (
    <Svg box={60}>
      <path d="M26.5 19 23 43M38 19l-3.5 24M20 24h23M18 35.25h23" strokeWidth={2.75} />
    </Svg>
  )
}

/**
 * 보내기(글을 쳤을 때 # 자리, screenshots3 #15): 노란 원(가운데 656,1508 · 지름 60) 안의 검은 종이비행기.
 * #15 의 줄마다 잉크 가장자리(부분 덮임 보간)를 직선으로 맞춘 값(원 상자 기준 = 화면 − (626,1478), 원 가운데가 (30,30)):
 * - 윗날개 위 가장자리: 화면 x = 662.74 + 1.905(y − 1500.5) · 뒤 가장자리: x = 645.96 + 0.292(y − 1500.5). 두 선이 만나는 뾰족점 (16.92,12.1), 둥글기 2.6
 * - 끝: 위아래 선이 만나는 뾰족점 (51.03,30), 둥글기 4.27(잉크 끝 x 672.1). 아랫날개는 y 1508(상자 30) 기준 대칭(맨 위 1493 · 맨 아래 1522)
 * - 뒤쪽 가운데의 가는 틈: 뒤 가장자리 (21.49,27.75)·(21.49,32.25)에서 (32.65,30)으로 모이는 쐐기(1506~1509 줄의 모자란 잉크 양으로 기울기 0.2 를 구함)
 * 맞춘 결과(캡처, 640,1490,36,36): 밝기 110 미만 픽셀 445(#15 451, 전 283), 잉크 무게 중심 656.10,1507.98(#15 656.21,1508.02, 전 657.20,1509.03).
 * 전에는 날개가 가늘고 틈이 넓은 삼각형이라 잉크가 #15 의 63% 였다(검수 2026-12-11).
 */
export function SendIcon() {
  return (
    <Svg box={60}>
      <path
        d="M18.64 17.98A2.6 2.6 0 0 1 22.34 14.94L43.82 26.22A4.27 4.27 0 0 1 43.82 33.78L22.34 45.06A2.6 2.6 0 0 1 18.64 42.02L21.41 32.54A0.5 0.5 0 0 1 21.79 32.19L32.65 30L21.79 27.81A0.5 0.5 0 0 1 21.41 27.46Z"
        fill="#191919"
        stroke="none"
      />
    </Svg>
  )
}

/**
 * 키보드 버튼(이모티콘 패널이 열려 있을 때 이모티콘 단추 자리, video2@24.3 ±2): 회색 둥근 사각 39.5(모서리 약 10, #cfd4d8) 안에
 * 점 3 x 2(가운데 x 11 · 19 · 27, y 11 · 19, 지름 약 4.2)와 아래 막대(9..29 × 27.5, 두께 3).
 */
export function KeyboardIcon() {
  return (
    <Svg box={39.5}>
      {[11, 19, 27].flatMap((x) => [11, 19].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={2.1} fill="currentColor" stroke="none" />))}
      <path d="M10.5 27.5h17" strokeWidth={3} />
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

/**
 * 날짜 구분 줄의 꺾쇠 ">": 잉크 9 x 15, 세로 가운데 = 알약 가운데(video3 f1015 482..490 × 338..353 — 끝 (482,338.5)·(482,353), 꼭짓점 (490,346);
 * video1 t121 은 475..484 × 196..211, ±1), 두께 약 2.5
 */
export function DividerChevronIcon() {
  return (
    <Svg w={9} h={15}>
      <path d="m1.25 1.25 6.5 6.25-6.5 6.25" strokeWidth={2.5} />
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

/**
 * 공유: 원 지름 56 안의 위 화살표 + 아래가 막힌 쟁반, 두께 약 2.75.
 * 잉크는 원 가운데에 놓인 26 x 25(video2@9.62 270..295 × 983..1008 · video3 f3589 270..296 × 450..476, 둘 다 원 가운데 x 283).
 * 전에는 쟁반이 22 폭이고 1 왼쪽으로 치우쳐 있었다(2026-12-11 k091 캡처에서 찾아 고침): 쟁반 16.5..39.5, 화살촉 ±7
 */
export function ShareIcon() {
  return (
    <Svg box={56}>
      <path d="M28 31V15.5M21 22.5l7-7 7 7" strokeWidth={2.75} />
      <path d="M16.5 27v8.5q0 1.5 1.5 1.5h20q1.5 0 1.5-1.5V27" strokeWidth={2.75} />
    </Svg>
  )
}

/**
 * 공감 하트(screenshots3 #15 공감 알약 안, 색 #fe4a4b): 잉크 107.8..140.2 × 1401.5..1427.6(알약 왼쪽 위 97.5,1389.75 기준 10.3 · 11.75).
 * 그림 상자 37 x 30 은 알약 기준 (8, 9.75) 에 놓는다(emoticons.ts REACTIONS.heart). 좌표는 그 상자 기준.
 */
export function HeartIcon() {
  return (
    <Svg w={37} h={30}>
      <path
        d="M18.5 28.1C14 24 2.3 18 2.3 9.9 2.3 5.1 6.1 2 10.5 2c3.5 0 6.6 2.1 8 4.7C19.9 4.1 23 2 26.5 2c4.4 0 8.2 3.1 8.2 7.9 0 8.1-11.7 14.1-16.2 18.2z"
        fill="#fe4a4b"
        stroke="none"
      />
    </Svg>
  )
}

/** 길게 누름 공감 줄의 "+": 검은 원 #2e2e2e 지름 43(가운데 602,371 — screenshots3 #16) 안 흰 + (팔 길이 21, 두께 3) */
export function LongPressPlusIcon() {
  return (
    <Svg box={43}>
      <circle cx={21.5} cy={21.5} r={21.5} fill="#2e2e2e" stroke="none" />
      <path d="M11.5 21.5h20M21.5 11.5v20" stroke="#ffffff" strokeWidth={3} />
    </Svg>
  )
}
