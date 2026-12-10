import { u } from '@/lib/u'
import { HOST_BADGE } from '@/screens/room-open/metrics'

/*
 * 오픈채팅방 아이콘. 옛 영상 video1 t119 · @123.5 프레임을 6배로 키워 따라 그렸다(영상 값 ±2).
 * viewBox 는 아이콘이 들어가는 상자 크기(u)이고, 좌표는 화면 좌표에서 상자 왼쪽 위를 뺀 값이다.
 */

/**
 * "댓글 N" 알약 안 ↳ (알약 왼쪽 위 기준, t119 알약 A·B 의 잉크를 행마다 잼): 세로 획 가운데 x 17.5(잉크 114..117), 위 끝 14.5 →
 * 25 에서 꺾여(모서리 반지름 약 3) 가로로 끝 30.5 까지, 화살촉 (25, 19.5)·(25, 30.5). 두께 약 3, 끝 둥긂.
 */
export function CommentArrowIcon() {
  return (
    <svg aria-hidden viewBox="0 0 40 46" className="pointer-events-none absolute top-0 left-0" style={{ width: u(40), height: u(46) }} fill="none">
      <path d="M17.5 14.5V22Q17.5 25 20.5 25H30.5M25 19.5L30.5 25L25 30.5" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * 떠 있는 ↳ 단추의 화살표(원 상자 633.5,172 기준, t119 잉크를 행마다 잼): 세로 획 가운데 x 24(잉크 656..659), 위 끝 20(잉크 191) →
 * 40.5 에서 꺾여(반지름 약 4) 가로로 끝 48.5(잉크 684) 까지, 화살촉 (38.5, 30)·(38.5, 51). 두께 4, 끝 둥긂.
 */
export function FloatingArrowIcon() {
  return (
    <svg aria-hidden viewBox="0 0 72 72" className="pointer-events-none absolute inset-0" style={{ width: u(72), height: u(72) }} fill="none">
      <path d="M24 20V36.5Q24 40.5 28 40.5H48.5M38.5 30L48.5 40.5L38.5 51" stroke="#000000" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** "대화할 수 없는" 줄의 ! 원: 지름 30(186..216 × 1494..1523), 원은 글자색, ! 는 알약 바탕이 비쳐 보이게 흰색 */
export function BlockedIcon({ color }: { color: string }) {
  return (
    <svg aria-hidden viewBox="0 0 30 30" className="block shrink-0" style={{ width: u(30), height: u(30) }}>
      <circle cx={15} cy={15} r={15} fill={color} />
      <path d="M15 7.5V17" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" />
      <circle cx={15} cy={21.75} r={1.75} fill="#ffffff" />
    </svg>
  )
}

/**
 * 방장 표시(open-2 보낸 사람 그림 오른쪽 아래): 파란 원 지름 31(metrics HOST_BADGE) 안 흰 왕관.
 * 왕관은 지금 탭 방장 왕관(screens/now/icons CrownCircleIcon)과 같은 꼴을 비율대로 줄였다(영상에서는 봉우리 셋과 몸통만 보인다 — ±2)
 */
export function HostBadgeIcon() {
  return (
    <svg aria-hidden viewBox="0 0 31 31" className="block" style={{ width: u(HOST_BADGE.size), height: u(HOST_BADGE.size) }}>
      <circle cx={15.5} cy={15.5} r={15.5} fill={HOST_BADGE.color} />
      <path d="M8.25 15L11.4 17.9L15.5 11.6L19.6 17.9L22.75 15V22Q22.75 23.25 21.5 23.25H9.5Q8.25 23.25 8.25 22Z" fill="#ffffff" />
    </svg>
  )
}

/** 부제 "공유하기" 뒤 꺾쇠 ∨: 잉크 190..207 × 117..130(18 x 13), 두께 약 2.5 */
export function ShareChevronIcon() {
  return (
    <svg aria-hidden viewBox="0 0 18 13" className="block shrink-0" style={{ width: u(18), height: u(13) }} fill="none">
      <path d="M1.5 2.5L9 10.5L16.5 2.5" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
