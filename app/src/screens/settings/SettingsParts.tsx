import { u } from '@/lib/u'

/*
 * 설정 화면의 작은 그림들. 모두 스크린샷 3 #32·#33 에서 잰 값으로 그린 SVG 다(그림 파일 없음).
 */

/**
 * 내 사진 오른쪽 아래의 연필 표(#32): 흰 원 지름 50(잉크 x 93..143, y 233.5..283 → 가운데 118,258.5).
 * 원의 맨 바깥 한 줄(원 안쪽)이 옅은 회색 테다: 가운데에서 24 떨어진 화소가 위 237·오른쪽 240·아래 229·왼쪽 아래 226(흰 원 안은 255),
 * 아래쪽으로 갈수록 짙다 → 1 두께 안쪽 테 #efefef + 아래 안쪽만 조금 더 짙게(위로 1 옮긴 안쪽 그림자 6%).
 * 원 밖은 아래로 1 내린 흐린 그림자(아래 284 242 → 287 254, 오른쪽 143 249 → 145 254).
 * (테를 처음에 빼먹어 오른쪽 끝 잉크(허용오차 10)가 139 였다 → 지금 142 = 기준. 바퀴살 여덟 방향 23..28 의 평균 차 4.63 → 2.48)
 * 연필은 45° 로 누운 채운 꼴: 몸통 띠 x+y = 371.4..381.6, 왼쪽 아래 끝은 세로 x 108.25·가로 y 268.4 로 잘림,
 * 몸통과 뚜껑 사이 틈은 x−y ≈ −133, 뚜껑 끝은 둥긂(행마다 잉크 구간을 재어 그림, 겹쳐 본 평균 차 8.09 중 대부분은 둘레의 민트색).
 * 좌표는 원의 왼쪽 위(93, 233.5)를 0 으로 옮긴 값.
 */
export function PencilBadge({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block size-50 rounded-full bg-white ${className ?? ''}`}
      style={{ boxShadow: `inset 0 ${u(-1)} ${u(1)} rgba(0, 0, 0, 0.06), inset 0 0 0 ${u(1)} #efefef, 0 ${u(1)} ${u(2.5)} rgba(0, 0, 0, 0.13)` }}
    >
      <svg viewBox="93 233.5 50 50" className="size-50" fill="#191919">
        <path d="M108.25 263.15L118.4 253L123.5 258.1L113.2 268.4H108.25Z" />
        <path d="M119.7 251.7L122.3 249.1Q123.3 248.1 124.3 249.1L127.4 252.2Q128.4 253.2 127.4 254.2L124.8 256.8Z" />
      </svg>
    </span>
  )
}

/**
 * 새 소식 표 "N"(#33 통화 줄): 빨간 원 지름 29(x 151..180, y 496..525), 색은 탭 배지와 같은 --color-badge(#ff472b 잰 값 그대로).
 * 흰 N 은 굵은 산세리프 꼴: 잉크 x 160.2..170.4, y 504..516.6, 기둥 굵기 2.6 → 채운 다각형으로 그림.
 */
export function NewBadge({ testId }: { testId?: string }) {
  return (
    <svg viewBox="0 0 29 29" className="size-29 shrink-0" aria-label="새 소식" role="img" data-testid={testId}>
      <circle cx="14.5" cy="14.5" r="14.5" fill="var(--color-badge)" />
      <path d="M9.2 20.6V8H11.6L16.8 16.2V8H19.4V20.6H17L11.8 12.4V20.6Z" fill="#ffffff" />
    </svg>
  )
}

/**
 * 카카오멤버십 띠 오른쪽 끝 ">"(#32): 잉크 x 649..662, y 351..376, 색 #888888, 굵기 2.5.
 * 선 가운데: 위 끝 (650.3,352.3) → 꼭짓점 (660.6,363.6) → 아래 끝 (650.3,374.9).
 */
export function BandChevron({ className }: { className?: string }) {
  return (
    <svg
      viewBox="643 340 24 48"
      className={className}
      fill="none"
      stroke="#888888"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M650.3 352.3L660.6 363.6L650.3 374.9" />
    </svg>
  )
}
