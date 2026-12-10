import { useId } from 'react'

/*
 * 지금 탭에서만 쓰는 작은 그림(SVG). 모양은 스크린샷 3 #22 를 10~12배로 키워 본 것이다(영상만 있는 것은 ±2 라고 적었다).
 */

/**
 * 방장 표시: 진회색 원(지름 30, #424242) 안에 흰 왕관(#22 7번 줄 143..172 × 1260..1289).
 * 왕관: 봉우리 셋(가운데가 높다) 위에 작은 점 셋, 아래는 평평한 몸통(잉크 149..166 × 1270..1283).
 */
export function CrownCircleIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 30" className={`size-30 shrink-0 ${className}`} aria-hidden="true">
      <circle cx={15} cy={15} r={15} fill="#424242" />
      <g fill="#ffffff">
        <circle cx={5.25} cy={12} r={1.25} />
        <circle cx={15} cy={7.75} r={1.25} />
        <circle cx={24.75} cy={12} r={1.25} />
        <path d="M6.5 14.5L10 17.75L15 10.75L20 17.75L23.5 14.5V22.5Q23.5 23.75 22.25 23.75H7.75Q6.5 23.75 6.5 22.5Z" />
      </g>
    </svg>
  )
}

/**
 * 알림 끔: 채운 종 + 왼쪽 아래 → 오른쪽 위 사선. 사선의 오른쪽 아래에 종을 가르는 빈 줄이 있다. 24 x 24 칸.
 * 지금 탭에서는 video1 t113 16번 줄(±2)에서만 보이고, 채팅 탭의 알림 끔(screens/chats/icons.tsx MuteIcon — video1 t085 를 10배로 본 모양)과
 * 같은 모양이다. 채팅 탭 내부 부품을 빌려 쓰지 않으려고(그 구역이 바꾸거나 옮겨도 이 탭이 깨지지 않게, 검수 2026-12-11) 같은 수치로 여기에 둔다.
 *   종: x 3..21, 위가 둥근 몸통(맨 위 y 2), 아래 끝 y 18 / 추: x 9..15, y 20..22.5 / 사선: (1.5, 23) → (23, 1.5) 굵기 2.5 / 빈 줄: x + y = 27.5 굵기 2.2
 */
export function MuteIcon({ className = '' }: { className?: string }) {
  // 한 화면에 여러 번 그려지므로 mask id 가 겹치지 않게 한다(useId 의 특수문자는 url(#…) 에서 깨질 수 있어 뺀다)
  const id = `now-mute${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  return (
    <svg viewBox="0 0 24 24" className={`size-24 ${className}`} aria-hidden="true">
      <defs>
        <mask id={id}>
          <rect width={24} height={24} fill="#ffffff" />
          <path d="M0 27.5L27.5 0" stroke="#000000" strokeWidth={2.2} />
        </mask>
      </defs>
      <g mask={`url(#${id})`} fill="currentColor">
        <path d="M3 18V10Q3 2 12 2Q21 2 21 10V18Z" />
        <rect x={9} y={20} width={6} height={2.5} rx={1} />
      </g>
      <path d="M1.5 23L23 1.5" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" />
    </svg>
  )
}

/** 배너 머리줄 끝의 꺾쇠 ">"(#22 잉크 284..289 × 307..317, 가는 회색 선) */
export function EyebrowChevronIcon() {
  return (
    <svg viewBox="0 0 8 12" className="h-12 w-8 shrink-0" aria-hidden="true">
      <path d="M1.5 1L6 6L1.5 11" fill="none" stroke="#686868" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
