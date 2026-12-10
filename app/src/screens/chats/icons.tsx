import { useId, type ReactNode } from 'react'

/*
 * 채팅 탭에서만 쓰는 아이콘(SVG). 좌표는 기준 화면의 좌표(u) 그대로 적고, viewBox 로 그 자리를 잘라 그린다.
 * 확대 그림: docs/spec/crops/chats/ (team-badge, mute-icon, chip-plus, sheet-options).
 * 색은 currentColor 를 쓰고, 쓰는 쪽이 글자색으로 정한다.
 */

/**
 * 칩 줄 끝 "+" 칩 안의 십자와 빨간 점. 칩 상자(chats.jpg x 351..422, y 161..232) 전체를 덮는 71 x 71 그림이다.
 *   십자: 가로 막대 x 372..402 · y 195..199, 세로 막대 x 385..389 · y 182..212 (굵기 4, 끝이 각짐), #696969
 *   빨간 점: x 397..404, y 180..187 → 가운데 (400.5, 183.5), 지름 7, #ff472b
 */
export function ChipPlusIcon() {
  return (
    <svg viewBox="351 161 71 71" className="absolute inset-0 size-71" aria-hidden="true">
      <path d="M372 197H402M387 182V212" stroke="currentColor" strokeWidth={4} />
      <circle cx={400.5} cy={183.5} r={3.5} className="fill-badge" />
    </svg>
  )
}

/**
 * 팀채팅 표시: 짙은 회색 원 안의 흰 깃발(video1 t085 x 143..173, y 1178..1208 을 10배로 본 모양, ±2).
 * 원 지름 31, 색 #424244(가장자리를 뺀 화소 #3c3d3d~#454545).
 * 깃발(원의 왼쪽 위를 0,0 으로): 깃대 x 9.5..12.5 · y 7.5..24.5, 깃발 x 12.5..22.5 · 위 7.5→9.5, 아래 18→19.8 로 오른쪽이 처진 물결.
 */
export function TeamBadgeIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 31 31" className={`size-31 ${className}`} aria-hidden="true">
      <circle cx={15.5} cy={15.5} r={15.5} fill="#424244" />
      <path d="M9.5 7.5H14C16.5 7.5 17.5 9.5 20 9.5H22.5V19.8H20C17.5 19.8 16.5 18 14 18H12.5V24.5H9.5Z" fill="#ffffff" />
    </svg>
  )
}

/**
 * 알림 끔: 채운 종 + 왼쪽 아래 → 오른쪽 위 사선. 사선의 오른쪽 아래에 종을 가르는 빈 줄이 있다
 * (video1 t085 x 419..441, y 1182..1204 를 10배로 본 모양, ±2). 24 x 24 칸(왼쪽 위 = 418, 1181).
 *   종: x 3..21, 위가 둥근 몸통(맨 위 y 2), 아래 끝 y 18 / 추: x 9..15, y 20..22.5
 *   사선: (1.5, 23) → (23, 1.5) 굵기 2.5 / 빈 줄: x + y = 27.5 를 따라 굵기 2.2
 */
export function MuteIcon({ className = '' }: { className?: string }) {
  // 한 화면에 여러 번 그려지므로 mask id 가 겹치지 않게 한다(useId 의 특수문자는 url(#…) 에서 깨질 수 있어 뺀다)
  const id = `mute${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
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

/*
 * 새로운 채팅 시트의 세 칸 아이콘(video1 t104 를 10배로 본 모양, 선 굵기 2.5, ±2).
 * 세 칸의 가운데 x 140 · 360 · 580 에 48 x 48 칸을 두고(위 끝 y 189.5), 안에서는 화면 좌표 그대로 그린다.
 */
function SheetIconSvg({ centerX, children }: { centerX: number; children: ReactNode }) {
  return (
    <svg
      viewBox={`${centerX - 24} 189.5 48 48`}
      className="size-48"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

/**
 * 일반채팅: 가로로 조금 긴 타원 말풍선(가운데 141,211.5 · 반지름 20.5 x 17.75) + 왼쪽 아래 꼬리.
 * 꼬리는 타원의 x 128.5 점에서 곧게 내려가 끝(128.5, 233)에서 타원의 x 136 점으로 올라간다(잉크 x 119..162, y 192..234).
 */
export function NormalChatIcon() {
  return (
    <SheetIconSvg centerX={140}>
      <path d="M136 228.71A20.5 17.75 0 1 0 128.5 225.57V233Z" />
    </SheetIconSvg>
  )
}

/**
 * 팀채팅: 왼쪽 깃대(x 344.5, y 196.5..233) + 물결 깃발(위 끝 왼쪽이 높고 오른쪽이 처짐, 아래 끝은 위 끝을 22.5 내린 모양).
 * 잉크 x 343..377, y 192..234.
 */
export function TeamChatIcon() {
  return (
    <SheetIconSvg centerX={360}>
      <path d="M344.5 196.5C352 187 364 204 375.5 198.5V221C364 226.5 352 209.5 344.5 219Z" />
      <path d="M344.5 196.5V233" />
    </SheetIconSvg>
  )
}

/**
 * 비밀채팅: 자물쇠. 몸통 x 563.5..596 · y 205.5..234(모서리 1), 고리 x 569.5..590(위 끝 192.75), 가운데 열쇠 구멍 x 580 · y 216..223.
 * 잉크 x 562..598, y 191..236.
 */
export function SecretChatIcon() {
  return (
    <SheetIconSvg centerX={580}>
      <rect x={563.5} y={205.5} width={32.5} height={28.5} rx={1} />
      <path d="M569.5 205.5V203A10.25 10.25 0 0 1 590 203V205.5" />
      <path d="M580 216V223" />
    </SheetIconSvg>
  )
}
