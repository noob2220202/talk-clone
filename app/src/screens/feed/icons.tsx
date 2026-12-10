import type { ReactNode } from 'react'

/*
 * 소식 게시물 버튼 줄의 아이콘(하트·댓글·공유·저장). docs/spec/feed.md 6절, 참고 그림 docs/spec/crops/feed/action-*.png.
 *
 * 모두 45 x 36 칸(버튼 줄의 아이콘 칸) 안에 그리고, 잉크의 가운데가 칸 가운데(22.5, 18)에 오게 했다.
 * 잰 잉크 상자(t023, 버튼 줄 윗변 1117.5 · t006 1262) → 칸 좌표:
 *   하트 42x36   (32..73 × 1262..1297)        → x 1.5..43.5, y 0..36
 *   댓글 38x37   (147..184 × 1117..1153)      → x 3.5..41.5, y −0.5..36.5
 *   공유 34x34   (247..280 × 1119..1152)      → x 6..40,   y 1.5..35.5
 *   저장 32x34   (323..354 × 1119..1152)      → x 6.5..38.5, y 1.5..35.5
 * 선 두께 3.5(색 #191919). 선은 경로의 양쪽으로 1.75 씩 나가므로 경로는 잉크 끝에서 1.75 안쪽을 지난다.
 */

const STROKE = 3.5

function ActionSvg({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 45 36"
      fill="none"
      stroke="currentColor"
      strokeWidth={STROKE}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="block h-36 w-45 overflow-visible"
    >
      {children}
    </svg>
  )
}

/** 빈 하트: 위 두 둥근 봉우리(꼭대기 x 12·33), 가운데 오목점(위 끝에서 약 7 아래), 아래 뾰족 끝 */
export function HeartIcon() {
  return (
    <ActionSvg>
      <path d="M22.5 8.5C20.6 4.3 16.4 1.75 12 1.75C6.9 1.75 3.25 5.9 3.25 11.5C3.25 19.5 13 26.5 22.5 34.25C32 26.5 41.75 19.5 41.75 11.5C41.75 5.9 38.1 1.75 33 1.75C28.6 1.75 24.4 4.3 22.5 8.5Z" />
    </ActionSvg>
  )
}

/**
 * 댓글: 가로로 조금 넓은 타원 말풍선 + 왼쪽 아래 짧은 꼬리.
 *   타원 가운데 (22.5, 15.5), 반지름 17.25 x 14.25. 꼬리는 타원의 x 10 점 → 끝 (14.25, 34.75) → 타원의 x 20.5 점.
 *   타원 위 점의 y = 15.5 + 14.25 × √(1 − ((x − 22.5) / 17.25)²) 로 미리 계산했다(x 10 → 25.3, x 20.5 → 29.65).
 */
export function CommentIcon() {
  return (
    <ActionSvg>
      <path d="M10 25.3A17.25 14.25 0 1 1 20.5 29.65L14.25 34.75Z" />
    </ActionSvg>
  )
}

/** 공유: 위가 열린 쟁반(아래 모서리 둥금) + 가운데 위로 향한 화살표(날개 45°, 자루는 쟁반 아래 변 위 약 11 에서 끝남) */
export function ShareIcon() {
  return (
    <ActionSvg>
      <path d="M7.75 19.75V30.25Q7.75 33.75 11.25 33.75H34.75Q38.25 33.75 38.25 30.25V19.75" />
      <path d="M22.5 22.25V3.25M13.75 12L22.5 3.25L31.25 12" />
    </ActionSvg>
  )
}

/** 저장(책갈피): 위 두 모서리 둥금(약 4), 아래 가운데가 위로 파인 V(꼭짓점은 아래 끝에서 약 8.5 위) */
export function SaveIcon() {
  return (
    <ActionSvg>
      <path d="M8.25 33.75V7.25Q8.25 3.25 12.25 3.25H32.75Q36.75 3.25 36.75 7.25V33.75L22.5 25.25Z" />
    </ActionSvg>
  )
}
