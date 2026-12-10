/*
 * 게임 칩의 아이콘(영상3 f3013 에서 재서 그림 — 영상이라 ±2). viewBox 는 기준 화면 좌표 그대로.
 */

/** 장르 줄 맨 앞 흰 원 안의 돋보기. 렌즈 고리 잉크 46..69 × 1151..1174(획 약 3), 손잡이 끝 약 (73, 1177.5), 가장 진한 #070707 */
export function GameSearchIcon() {
  return (
    <svg viewBox="31 1135 60 60" className="size-60" fill="none" stroke="#191919" strokeWidth={3} strokeLinecap="round" aria-hidden="true">
      <circle cx={57.5} cy={1162.5} r={10} />
      <path d="M65 1170L72.75 1177.75" />
    </svg>
  )
}

/** "인기 게임" 제목 뒤 꺾쇠. 잉크 435..448 × 1072..1095, 가장 진한 #829399 */
export function SectionChevronIcon() {
  return (
    <svg viewBox="434 1071 16 26" className="h-26 w-16 shrink-0" fill="none" stroke="#829399" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M436.5 1073.5L446.5 1083.5L436.5 1093.5" />
    </svg>
  )
}

/** 게임 카드 "플레이 중" 표의 사람. 머리 원 가운데 (70.9, 1257.7) 반지름 4.4, 몸 x 61.7..80 × 1263.2..1270.7 */
export function PlayersIcon() {
  return (
    <svg viewBox="61 1252 20 20" className="size-20 shrink-0" fill="currentColor" aria-hidden="true">
      <circle cx={70.85} cy={1257.7} r={4.4} />
      <path d="M61.7 1270.7V1268.5A5.2 5.2 0 0 1 66.9 1263.3H74.8A5.2 5.2 0 0 1 80 1268.5V1270.7Z" />
    </svg>
  )
}
