/*
 * 채팅방 서랍의 아이콘. screenshots3 #17 · #18 을 화소 지도(밝기 단계)로 읽어 따라 그렸다(docs/spec/room-menu.md 5절).
 * 각 SVG 의 viewBox 는 "기준 화면에서 그 아이콘이 차지하는 상자(화면 좌표)"라서, 아래 경로의 숫자를 기준 화면의 잰 값과 바로 견줄 수 있다.
 * 놓을 때는 상자의 화면 좌표에서 부모(카드·버튼 상자)의 화면 좌표를 뺀 자리에 둔다(Glyph 의 origin).
 */
import type { ReactNode } from 'react'
import { u } from '@/lib/u'

type Box = readonly [x: number, y: number, w: number, h: number]

/** 아이콘 하나. box = 기준 화면에서의 상자, origin = 부모의 기준 화면 왼쪽 위 */
function Glyph({ box, origin, children }: { box: Box; origin: readonly [number, number]; children: ReactNode }) {
  const [x, y, w, h] = box
  return (
    <svg
      aria-hidden
      viewBox={`${x} ${y} ${w} ${h}`}
      className="pointer-events-none absolute block"
      style={{ left: u(x - origin[0]), top: u(y - origin[1]), width: u(w), height: u(h) }}
    >
      {children}
    </svg>
  )
}

type Origin = { origin: readonly [number, number] }

/** 아이콘 색(#17 획 가운데 화소): 초록 #01a952 · 회색 #838f9f · 파랑 #3292ff · 보라 #8c60eb */
const GREEN = '#01a952'
const GRAY = '#838f9f'
const BLUE = '#3292ff'
const PURPLE = '#8c60eb'
const WHITE_STROKE = { fill: 'none', stroke: '#ffffff', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** 사진/동영상: 초록 둥근 사각 55.5..89.5 × 492..526.5(모서리 8.5), 흰 해 (76.6,503.2) r 3.3, 흰 꺾은 선 두께 3.1 */
export function PhotoIcon({ origin }: Origin) {
  return (
    <Glyph box={[54, 490, 38, 39]} origin={origin}>
      <rect x={55.5} y={492.2} width={34.2} height={34.3} rx={8.5} fill={GREEN} />
      <circle cx={76.6} cy={503.2} r={3.3} fill="#ffffff" />
      <path d="M64.3 514.6 70.5 510.2l6.3 4.8 5.6-4.8" strokeWidth={3.1} {...WHITE_STROKE} />
    </Glyph>
  )
}

/** 파일: 회색 문서 56.7..89.7 × 717.8..752.6, 오른쪽 위가 접힌 삼각형(77.4..89 × 718..729.8)과 틈 약 3 */
export function FileIcon({ origin }: Origin) {
  return (
    <Glyph box={[54, 716, 38, 39]} origin={origin}>
      <path fill={GRAY} d="M62.3 717.8H73.7V729Q73.7 733.6 78.3 733.6H89.7V746.8Q89.7 752.6 83.9 752.6H62.5Q56.7 752.6 56.7 746.8V723.6Q56.7 717.8 62.3 717.8Z" />
      <path fill={GRAY} d="M77.4 719.6V727.4Q77.4 729.8 79.8 729.8H87.6Q89.9 729.8 88.5 728.2L79.3 718.6Q77.4 717.2 77.4 719.6Z" />
    </Glyph>
  )
}

/** 링크: 파랑 고리 둘(가운데 (73.25, 818) 에 대해 180° 돌린 꼴) + 가운데 막대. 두께 4.6 */
export function LinkIcon({ origin }: Origin) {
  const hook = 'M71.34 808.95A7.7 7.7 0 1 1 85.94 813.83L83.55 820.41'
  return (
    <Glyph box={[53, 799, 38, 38]} origin={origin}>
      <g fill="none" stroke={BLUE} strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round">
        <path d={hook} />
        <path d={hook} transform="rotate(180 73.25 818)" />
        <path d="M68.8 822.3 77.7 813.9" />
      </g>
    </Glyph>
  )
}

/** 일정: 파랑 달력 56.6..90.1 × 887.4..918.4(모서리 6.8), 고리 둘(가운데 x 65.5 · 81.4, 위 882.5), 흰 체크 두께 3.6 */
export function CalendarIcon({ origin }: Origin) {
  return (
    <Glyph box={[54, 880, 38, 40]} origin={origin}>
      <rect x={56.6} y={887.4} width={33.5} height={31} rx={6.8} fill={BLUE} />
      <path d="M65.5 884.7V889M81.4 884.7V889" stroke={BLUE} strokeWidth={4.2} strokeLinecap="round" />
      <path d="M66.6 901.3 71.9 906.1l6.8-7.7" strokeWidth={3.6} {...WHITE_STROKE} />
    </Glyph>
  )
}

/** 톡보드: 회색 메모 56.6..88.5 × 1013.2..1047.3(모서리 6.5), 흰 줄 둘, 오른쪽 아래를 비스듬히 자른 틈(약 3.7)과 연필 */
export function BoardIcon({ origin }: Origin) {
  return (
    <Glyph box={[54, 1011, 38, 38]} origin={origin}>
      <path fill={GRAY} d="M63 1013.2H82A6.5 6.5 0 0 1 88.5 1019.7V1024.8L72.5 1040.8V1047.3H63A6.5 6.5 0 0 1 56.6 1040.8V1019.7A6.5 6.5 0 0 1 63 1013.2Z" />
      <path d="M66.3 1022H78.7M66.3 1030.6H72.6" strokeWidth={3.4} {...WHITE_STROKE} />
      <path fill={GRAY} d="M75.8 1047.4 76 1042.5 85.4 1033.1A3.5 3.5 0 0 1 90.4 1038.1L81 1047.4Z" />
    </Glyph>
  )
}

/** 공지: 파랑 확성기. 왼쪽 조각 373.4..380.6 × 1020.2..1035.6, 나팔 384.3..407.4(위·아래 변 기울기 약 21°), 손잡이 384.3..392.6 아래 1047.6 */
export function NoticeIcon({ origin }: Origin) {
  return (
    <Glyph box={[369, 1010, 40, 40]} origin={origin}>
      <path fill={BLUE} d="M380.6 1020.2V1035.6H377.6Q373.4 1035.6 373.4 1031.2V1024.6Q373.4 1020.2 377.6 1020.2Z" />
      <path
        fill={BLUE}
        d="M384.3 1019.9 403.3 1012.8Q407.4 1011.6 407.4 1015.8V1040.2Q407.4 1044.4 403.3 1043.1L392.6 1039.5V1043.6Q392.6 1047.6 388.5 1047.6Q384.3 1047.6 384.3 1043.6Z"
      />
    </Glyph>
  )
}

/** 투표: 보라 상자 58.3..88.5 × 1097.3..1125(위 모서리 7) + 받침 54.2..92.6 × 1124.8..1129.6, 흰 체크 두께 3.3 */
export function VoteIcon({ origin }: Origin) {
  return (
    <Glyph box={[51, 1095, 43, 37]} origin={origin}>
      <path fill={PURPLE} d="M58.3 1125.4V1104.3Q58.3 1097.3 65.3 1097.3H81.5Q88.5 1097.3 88.5 1104.3V1125.4Z" />
      <rect x={54.2} y={1124.8} width={38.4} height={4.8} rx={2.4} fill={PURPLE} />
      <path d="M66.6 1111.4 72 1116.5l8.4-7.8" strokeWidth={3.3} {...WHITE_STROKE} />
    </Glyph>
  )
}

/**
 * 통화: 초록 수화기(잉크 373.5..406 × 1097..1129.5). 모양은 24 칸 격자의 수화기 외곽선(채팅방 상단바 통화 아이콘과 같은 꼴)을
 * 채워 1.625 배로 키워 기준 잉크 상자에 맞췄다.
 */
export function CallIcon({ origin }: Origin) {
  return (
    <Glyph box={[369, 1094, 39, 38]} origin={origin}>
      <path
        fill={GREEN}
        transform="translate(370.2 1093.75) scale(1.625)"
        d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
      />
    </Glyph>
  )
}

/** 챗봇: 회색 둥근 지붕 55.6..90.4 × 1232.5..1252.6 + 안테나 공 (73,1227.6) r 3.3, 흰 눈 둘, 받침 55.8..90.5 × 1255.6..1260.3 */
export function ChatbotIcon({ origin }: Origin) {
  return (
    <Glyph box={[53, 1221, 40, 42]} origin={origin}>
      <circle cx={73} cy={1227.6} r={3.3} fill={GRAY} />
      <rect x={71.2} y={1229} width={3.6} height={4.5} fill={GRAY} />
      <path fill={GRAY} d="M55.6 1252.6V1249.3A17.4 16.8 0 0 1 90.4 1249.3V1252.6Z" />
      <circle cx={68.5} cy={1243.2} r={2.6} fill="#ffffff" />
      <circle cx={77.5} cy={1243.2} r={2.6} fill="#ffffff" />
      <rect x={55.8} y={1255.6} width={34.7} height={4.7} rx={2.35} fill={GRAY} />
    </Glyph>
  )
}

/** 초대하기의 +: 파랑 #1771c9, 잉크 72..99 × 1021..1048(#18), 두께 3.2 */
export function InvitePlusIcon({ origin, color }: Origin & { color: string }) {
  return (
    <Glyph box={[70, 1019, 32, 32]} origin={origin}>
      <path d="M73.6 1034.75H97.9M85.75 1022.6V1046.9" stroke={color} strokeWidth={3.2} strokeLinecap="round" />
    </Glyph>
  )
}

/* ── 머리줄(#17). 버튼 상자(76) 안에 놓는다: origin = 상자의 화면 왼쪽 위 ── */

/** 알림(채운 종): 몸 501.8..530.4 × 86.7..117(둥근 머리 가운데 (516.1,101) r 14.3, 아래가 조금 벌어짐), 추 510.3..522.7 × 119.3..124.3 */
export function BellIcon({ origin }: Origin) {
  return (
    <Glyph box={[496, 84, 40, 42]} origin={origin}>
      <path fill="#191919" d="M501.8 101A14.3 14.3 0 0 1 530.4 101V109.4Q530.4 112.2 532.3 114.4Q533.2 117 530.4 117H501.8Q499 117 499.9 114.4Q501.8 112.2 501.8 109.4Z" />
      <path fill="#191919" d="M510.3 119.3H522.7A6.2 5 0 0 1 510.3 119.3Z" />
    </Glyph>
  )
}

/** 즐겨찾기(별 테두리): 가운데 (590.5,105.4), 바깥 꼭짓점 17.4 · 안쪽 11.4(통통한 별), 두께 3.6 */
export function StarIcon({ origin }: Origin) {
  return (
    <Glyph box={[568, 83, 45, 42]} origin={origin}>
      <path
        d="M590.5 88 597.2 96.18 607.05 100.02 601.34 108.92 600.73 119.48 590.5 116.8 580.27 119.48 579.66 108.92 573.95 100.02 583.8 96.18Z"
        fill="none"
        stroke="#191919"
        strokeWidth={3.6}
        strokeLinejoin="round"
      />
    </Glyph>
  )
}

/** 꽃잎 여섯 개 테두리(가운데 cx,cy · 평균 반지름 r0 · 물결 a). 꽃잎은 위·아래와 그 사이 60° 마다 */
function flowerPath(cx: number, cy: number, r0: number, a: number, steps = 120): string {
  const points: string[] = []
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2
    const r = r0 + a * Math.cos(6 * (t + Math.PI / 2))
    points.push(`${(cx + r * Math.cos(t)).toFixed(2)} ${(cy + r * Math.sin(t)).toFixed(2)}`)
  }
  return `M${points.join('L')}Z`
}
/** 설정(톱니 = 꽃잎 여섯 테두리 + 가운데 고리): 가운데 (666.2,104), 꽃잎 반지름 15.2~17.8, 고리 5.8, 두께 3.6(#17 잉크 647..684 × 84..124) */
const GEAR_OUTLINE = flowerPath(666.2, 104, 16.5, 1.3)
export function GearIcon({ origin }: Origin) {
  return (
    <Glyph box={[644, 82, 44, 45]} origin={origin}>
      <g fill="none" stroke="#191919" strokeWidth={3.6} strokeLinejoin="round">
        <path d={GEAR_OUTLINE} />
        <circle cx={666.2} cy={104} r={5.8} />
      </g>
    </Glyph>
  )
}
