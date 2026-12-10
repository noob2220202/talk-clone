import { u } from '@/lib/u'

/*
 * 이모티콘 패널의 작은 아이콘(SVG). 근거는 video2 @24.3·@26.5·@27.4·@29.0 프레임뿐이라(선명한 스크린샷 없음)
 * 가게·돋보기·반짝이·선물·지우기·시계·더보기 화살은 선 가운데·줄마다 폭을 잰 값(명세 3.1절), 자물쇠·설정·↵·새로 고침 고리는
 * 자리·크기만 잰 값이고 세부 꼴은 영상 정밀도(±2u) 안의 어림이다 — docs/spec/room-extras.md 6절 "미확인".
 * 캐릭터 얼굴·이모티콘 그림은 그리지 않는다(자리표시).
 */

const GRAY = '#6b6b6b'
/** 검색 동그라미 안 돋보기 색(맞춤값 — SearchIcon) */
const SEARCH_GRAY = '#4b4b4b'

/**
 * 탭 줄 오른쪽 이모티콘샵(가게) 아이콘. 칸 왼쪽 위 = 화면 (655, 985), 42 칸. 잰 값(video2 @24.3, 선 가운데·밝기 반값):
 *   차양 윗줄 y 988.7(657.6..695.7) · 차양 양옆 세로 x 658.95 / 694.2 · 칸막이 x 670.9 / 682.45(위에서 물결까지 곧게)
 *   아래 물결 반원 3개(반지름 약 5.9, 바닥 y 1006.8) · 몸통 양옆 x 660.1 / 693.0, 바닥 y 1023.0 · 문 x 672.3..681.1, 위 1012.9 · 선 약 2.8
 */
export function ShopIcon() {
  return (
    <svg viewBox="0 0 42 42" className="size-42" aria-hidden>
      <path
        d="M3.95 15.925V3.7H39.2V15.925A5.875 5.875 0 0 1 27.45 15.925A5.875 5.875 0 0 1 15.7 15.925A5.875 5.875 0 0 1 3.95 15.925ZM15.9 3.7V15.925M27.45 3.7V15.925M5.1 19V38H38V19M17.3 38V27.9H26.1V38"
        fill="none"
        stroke={GRAY}
        strokeWidth={2.8}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** 얇은 + (이모티콘 탭 묶음 줄 끝 620,1064 41x41 · 미니 탭) */
export function PlusIcon({ size = 41, color = GRAY }: { size?: number; color?: string }) {
  return (
    <svg viewBox="0 0 41 41" style={{ width: u(size), height: u(size) }} aria-hidden>
      <path d="M20.5 2V39M2 20.5H39" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
    </svg>
  )
}

/** 작은 > (검색 탭 띠 569,1094 7x11 #717a85, 묶음 이름 옆) */
export function TinyChevron({ color, w = 7, h = 11 }: { color: string; w?: number; h?: number }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: u(w), height: u(h) }} aria-hidden>
      <path d={`M1 1L${w - 1} ${h / 2}L1 ${h - 1}`} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** 자물쇠(검색 탭 띠 65,1083 21x26) */
export function LockIcon() {
  return (
    <svg viewBox="0 0 21 26" className="h-26 w-21" aria-hidden>
      <path d="M5 11V7.5A5.5 5.5 0 0 1 16 7.5V11" fill="none" stroke="#1a1a1a" strokeWidth={3} />
      <rect y={10} width={21} height={16} rx={3} fill="#1a1a1a" />
    </svg>
  )
}

/**
 * 돋보기(검색 동그라미 안, 칸 왼쪽 위 = 화면 637.5,1083.5). video2 @29.0 선 가운데: 고리 640.65..662.74 x 1087.12..1108.97
 * → 가운데 (651.7, 1098.05) 반지름 11 · 손잡이 x − y = −445.9 줄 위, 끝 약 (667.3, 1114) · 선 약 2.8.
 * 색: 영상 가장 어두운 밝기 77~109(같은 영상의 × #191919 선 3 은 33~49) → 영상 줄임을 흉내 내어 맞춘 회색 #4b4b4b(맞춤값)
 */
export function SearchIcon() {
  return (
    <svg viewBox="0 0 32 32" className="size-32" aria-hidden>
      <circle cx={14.2} cy={14.55} r={11} fill="none" stroke={SEARCH_GRAY} strokeWidth={2.8} />
      <path d="M22.1 22.3L29.6 29.5" stroke={SEARCH_GRAY} strokeWidth={2.8} strokeLinecap="round" />
    </svg>
  )
}

/**
 * 새로 고침(키워드 줄 끝 동그라미 안). @29.0: 고리 선 가운데 지름 23(가운데 660,1244.5), 오른쪽 아래 끝 +12° 에서 시계 방향으로
 * 위 오른쪽 −41.6° 까지 · 화살 ┘: 세로 x +11.75 (−14..−4.75), 가로 y −4.75 (+3.5..+11.75)
 */
export function RefreshIcon() {
  return (
    <svg viewBox="0 0 32 32" className="size-32" aria-hidden>
      <path d="M27.25 18.4A11.5 11.5 0 1 1 24.6 8.37" fill="none" stroke="#1a1a1a" strokeWidth={3} strokeLinecap="round" />
      <path d="M27.75 2V11.25H19.5" fill="none" stroke="#1a1a1a" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** 동그라미 안 → (검색 탭 미리보기 카드 "더보기" 위). @29.0: 고리 지름 34 · 화살대 −9.5..+8, 머리 (−2.5,∓7) → 끝 (+8,0) — 가운데 기준 */
export function CircleArrowIcon() {
  return (
    <svg viewBox="0 0 38 38" className="size-38" aria-hidden>
      <circle cx={19} cy={19} r={17} fill="none" stroke="#505052" strokeWidth={2.2} />
      <path d="M9.5 19H27M16.5 12L27 19L16.5 26" fill="none" stroke="#505052" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * 반짝이 큰 별의 윤곽(오른쪽 위 1/4, 가운데 기준·위쪽 +). video2 @26.5 에서 줄마다 밝기 반값 폭을 잰 값
 * (가운데 142.25,1086.25 · 1070 폭 3.5 … 1084 폭 31.6 · 1086 폭 33.3 — 위아래·좌우 대칭). 네 방향으로 뒤집어 닫는다.
 */
const SPARKLE_QUARTER: [number, number][] = [
  [0, 17], [1.2, 16.6], [2, 15.8], [3, 14], [3.8, 12], [4.6, 10], [5.5, 8], [6.5, 6.5],
  [8, 5.5], [10, 4.6], [12, 3.8], [14, 3], [15.8, 2], [16.6, 1.2], [17, 0],
]

function starPath(cx: number, cy: number, scale: number): string {
  const q = SPARKLE_QUARTER
  const loop: [number, number][] = [
    ...q,
    ...q.slice(0, -1).reverse().map(([x, y]): [number, number] => [x, -y]),
    ...q.slice(1).map(([x, y]): [number, number] => [-x, -y]),
    ...q.slice(1, -1).reverse().map(([x, y]): [number, number] => [-x, y]),
  ]
  return `M${loop.map(([x, y]) => `${+(cx + x * scale).toFixed(2)} ${+(cy - y * scale).toFixed(2)}`).join('L')}Z`
}

/**
 * 미니 탭 아이콘 줄(가운데 y 1084.5): 최근(시계) · 추천(반짝이) · 선물 · + · 설정 · 지우기. 잰 값(video2 @26.5, 밝기 반값):
 *   시계 동그라미 선 가운데 지름 40(35.5..75.5 x 1064.5..1104.5), 바늘 x 56 · 1073.5..1086 / 1085.5 · 56..64.5
 *   반짝이 큰 별 125.8..159.1 x 1069..1103.5, 작은 별 가운데 (158.9,1071) 폭 약 14.6 · 색 #313131(안쪽 #31~#34)
 *   선물 뚜껑 선 가운데 393.3..438.4 x 1072.8..1082.4 · 몸통 395..437 x ..1105 · 리본 띠 411.3..420.7(#737373) · 고리 395..437 x 1062.5..,
 *        안 #e6e6e6 · 고리 #7b7b7b · 선 #444(굵기 2.5) · 빨간 점 가운데 (439,1065.5) 지름 약 8.5
 *   지우기 648.3..697.3 x 1065.6..1103.6(#777, 왼쪽 끝 기울기 1.3) · X 가운데 (677,1084.3) 팔 ±8
 */
export function MiniRowIcon({ name }: { name: 'recent' | 'sparkle' | 'gift' | 'settings' | 'delete' }) {
  switch (name) {
    case 'recent':
      return (
        <svg viewBox="0 0 44 44" className="size-44" aria-hidden>
          <circle cx={22} cy={22} r={20} fill="none" stroke={GRAY} strokeWidth={2.75} />
          <path d="M22.5 11V23H31" fill="none" stroke={GRAY} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'sparkle':
      return (
        <svg viewBox="0 0 44 44" className="size-44" aria-hidden>
          <path d={starPath(18.75, 23.75, 1)} fill="#313131" />
          <path d={starPath(35.35, 8.5, 7.3 / 17)} fill="#313131" />
        </svg>
      )
    case 'gift':
      return (
        <svg viewBox="0 0 52 48" className="h-48 w-52" aria-hidden>
          {/* 칸 왼쪽 위 = 화면 (392, 1060.5) */}
          <path
            d="M4 12.3V5.8Q4 2.5 7.3 2.5H14.5Q16.4 2.5 17.8 4L20.5 6.8H27.5L30.2 4Q31.6 2.5 33.5 2.5H40.7Q44 2.5 44 5.8V12.3Z"
            fill="#7b7b7b"
            stroke="#444"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <rect x={1.3} y={12.3} width={45.1} height={9.6} rx={2} fill="#e6e6e6" stroke="#444" strokeWidth={2.5} />
          <path d="M3 21.9V41.5Q3 44.5 6 44.5H42Q45 44.5 45 41.5V21.9" fill="#e6e6e6" stroke="#444" strokeWidth={2.5} strokeLinejoin="round" />
          <rect x={20.5} y={12.3} width={7} height={32.2} fill="#737373" stroke="#444" strokeWidth={2.5} />
          <path d="M20.5 6.8V12.3M27.5 6.8V12.3" stroke="#444" strokeWidth={2.5} />
          <circle cx={47} cy={5} r={4.25} fill="#ee4508" />
        </svg>
      )
    case 'settings':
      return (
        <svg viewBox="0 0 44 44" className="size-44" aria-hidden>
          <path
            d="M18.5 4H25.5L26.6 9.2L31 11.8L36 10.1L39.5 16.2L35.6 19.7V24.3L39.5 27.8L36 33.9L31 32.2L26.6 34.8L25.5 40H18.5L17.4 34.8L13 32.2L8 33.9L4.5 27.8L8.4 24.3V19.7L4.5 16.2L8 10.1L13 11.8L17.4 9.2Z"
            fill="none"
            stroke={GRAY}
            strokeWidth={2.8}
            strokeLinejoin="round"
          />
          <circle cx={22} cy={22} r={6.5} fill="none" stroke={GRAY} strokeWidth={2.8} />
        </svg>
      )
    case 'delete':
      return (
        <svg viewBox="0 0 49 38" className="h-38 w-49" aria-hidden>
          <path d="M1.2 20.6Q0.2 19 1.2 17.4L13.6 1.2Q14.5 0 16 0H44Q49 0 49 5V33Q49 38 44 38H16Q14.5 38 13.6 36.8Z" fill="#777" />
          <path d="M21 10.8L37 26.8M37 10.8L21 26.8" stroke="#fff" strokeWidth={2.75} strokeLinecap="round" />
        </svg>
      )
  }
}

/** 미니 탭 아래 ↵(보내기) */
export function ReturnIcon() {
  return (
    <svg viewBox="0 0 32 28" className="h-28 w-32" aria-hidden>
      <path d="M28 3V12Q28 17 23 17H5M12 9.5L4.5 17L12 24.5" fill="none" stroke="#1a1a1a" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
