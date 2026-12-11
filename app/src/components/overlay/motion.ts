/*
 * 오버레이의 움직임 값. 모두 기준 영상의 연속 프레임에서 잰 값이다(근거: docs/spec/ui.md 3절).
 *
 * - 영상은 녹화 시각(pts)이 고르지 않지만, 값의 변화는 한 프레임에 일정한 양씩 바뀐다(예: 어둠막 밝기 15씩).
 *   그래서 "화면이 60Hz 로 그려졌다"고 보고 프레임 수 × 16.7ms 로 시간을 셌다.
 * - 가속 곡선은 직접 잴 수 없다. 프레임별 위치 표에 cubic-bezier 를 맞춰 오차가 가장 작은 것을 골랐다(= "맞춤값").
 */

/** cubic-bezier 4개 값. motion 의 ease 로 그대로 넘긴다. */
export type Bezier = [number, number, number, number]

/** 시간 반전 곡선: 열림 곡선을 거꾸로 재생한 닫힘(영상에서 닫힘이 열림의 거꾸로로 보였다) */
export function reverseBezier([x1, y1, x2, y2]: Bezier): Bezier {
  return [1 - x2, 1 - y2, 1 - x1, 1 - y1]
}

/** 어둠막의 진하기(검정의 불투명도). 같은 요소의 원래 색 ↔ 어두워진 색 쌍으로 계산 */
export const DIM_ALPHA = {
  /** 위 시트(친구 추가·새로운 채팅): friends.jpg ↔ friend-add-qr.jpg 흰 바탕 255 → 76, 0.700 */
  topSheet: 0.7,
  /** 가운데 대화상자: video1 t119 ↔ t117, 비 0.497 */
  dialog: 0.5,
  /** 아래 시트(첨부): video2 @11.0 ↔ @12.2 원본 프레임, 비 0.500 */
  bottomSheet: 0.5,
} as const

/** 어둠막이 깔리는 시간: 세 종류 모두 12프레임 동안 같은 양씩(직선) → 0.2초 */
export const DIM_IN = { duration: 0.2, ease: 'linear' } as const

/**
 * 위 시트: 화면 높이만 한 층(시트 + 시트 아래에 붙은 카드·안내)이 통째로 위에서 내려온다.
 * 친구 추가(시트 325)와 새로운 채팅(시트 545)의 위치 표가 프레임마다 똑같다 → 시트 높이와 무관한 "화면 한 장" 이동.
 * 350ms, cubic-bezier(0.3,0.2,0.5,1) (맞춤값, 오차 1.95u). 닫힘은 같은 곡선의 거꾸로, 같은 시간.
 */
export const TOP_SHEET = {
  duration: 0.35,
  easeIn: [0.3, 0.2, 0.5, 1] as Bezier,
} as const

/**
 * 아래 시트(video2 @11.9~12.2, @19.6~19.8, @18.4~18.7).
 * - 열림: 어둠막이 0.2초 깔리는 동안 시트는 안 보이다가, 끝 무렵 2프레임 만에 올라온다(1600→1077→805).
 * - 닫힘: 145ms, 처음 느리고 끝이 빠름 cubic-bezier(0.6,0,1,1) (맞춤값, 오차 4u). 어둠막은 같은 때 0.2초 직선으로 걷힘.
 * - 끌었다 놓았을 때 자리 찾기: 280ms cubic-bezier(0.25,1,0.55,1) (맞춤값, 오차 2u).
 */
export const BOTTOM_SHEET = {
  openDelay: 0.165,
  openDuration: 0.04,
  closeDuration: 0.145,
  closeEase: [0.6, 0, 1, 1] as Bezier,
  settleDuration: 0.28,
  settleEase: [0.25, 1, 0.55, 1] as Bezier,
} as const

/**
 * 대화상자(video1 @116.7~116.95, @118.95~119.2). 크기 변화 없이 불투명도만 바뀐다.
 * - 열림: 어둠막과 거의 동시에 시작, 200ms cubic-bezier(0.35,0,0.65,1) (맞춤값).
 * - 닫힘: 175ms cubic-bezier(0.45,0,0.4,0.8) (맞춤값). 어둠막은 직선으로 걷히다가
 *   상자가 사라지는 때(약 0.16초) 남은 25% 가 한 번에 없어진다.
 */
export const DIALOG = {
  inDuration: 0.2,
  inEase: [0.35, 0, 0.65, 1] as Bezier,
  outDuration: 0.175,
  outEase: [0.45, 0, 0.4, 0.8] as Bezier,
  dimOutDuration: 0.16,
  /** 사라지기 직전 어둠막의 남은 비율(밝기 114/130 → 0.123/0.5) */
  dimOutRemain: 0.25,
} as const

/**
 * 팝오버(video1 @106.9~107.16, @108.6~108.86).
 * - 열림: 오른쪽 위 모서리를 기준으로 상자가 커진다. 높이 220ms cubic-bezier(0.4,0.4,0.3,1),
 *   폭은 더 빨리 210ms cubic-bezier(0,0.4,0.05,0.8) (둘 다 맞춤값). 안의 글자는 상자 아래쪽으로
 *   모자란 높이의 0.7 배만큼 위로 밀려 있다가 따라 내려오고(맞춤값), 처음 약 4프레임 동안 흐릿하다.
 * - 닫힘: 크기는 그대로, 직선으로 흐려져 사라진다. 175ms: video3 k014(f0650~f0659, 친구 탭 톱니 메뉴) 항목 글자 진하기
 *   0.81 · 0.64 · 0.53 · 0.45 · 0.33 · 0.20 · 0.12 · 0.05 · 0 을 직선으로 맞춘 값(23.937 → 24.112초). video1 은 약 200ms 였다 — 새 영상을 따름
 *   (docs/requests/video3-friends.md 1).
 */
export const POPOVER = {
  heightDuration: 0.22,
  heightEase: [0.4, 0.4, 0.3, 1] as Bezier,
  widthDuration: 0.21,
  widthEase: [0, 0.4, 0.05, 0.8] as Bezier,
  contentLag: 0.7,
  contentFade: 0.07,
  outDuration: 0.175,
} as const

/**
 * 누름 표시(video1 @102.79~103.17, 상단바 새 채팅 아이콘).
 * 눌린 뒤 약 4프레임(65ms) 동안 원이 커지며 진해지고, 손을 떼면 약 4프레임(70ms) 동안 옅어진다.
 */
export const PRESS = {
  inDuration: 0.065,
  outDuration: 0.07,
} as const

/**
 * 아이콘 버튼의 누름 원(Pressable circle 에 넘기는 값, 시간은 초). 상단바 아이콘(chrome 의 MainAppBar)과 머리줄 ←(SubAppBar)가 함께 쓴다.
 * 상단바 아이콘 네 번 누름을 원래 프레임으로 잰 값(chrome 담당 — docs/spec/chrome.md 2절 "누를 때 회색 원", MainAppBar.tsx 주석, 영상 ±2):
 *   - 누른 자리에서 시작해 아이콘 가운데로 옮겨 가며 커진다(circleFrom="pointer"). 다 커지기 0.24초 cubic-bezier(0.2, 0.8, 0.5, 1)(맞춤값).
 *   - 0.07초 직선으로 다 진해진다. 짧게 눌러도 0.25초는 남아 있다가 0.1초 직선으로 옅어진다.
 * 머리줄 ←(video1 37.997~38.18, 60fps — docs/audit/before-edit.json ui 의 SubAppBar 항목)도 같은 꼴이다:
 *   첫 프레임에 이미 지름 약 56~58 의 원이 누른 쪽(57.5,107.5)에 있고 가운데(52,104)로 옮겨 가며 커지며, 밝기 246→239→232→226→223 으로 약 0.067초에 다 진해진다.
 * 다 커진 지름은 쓰는 쪽이 준다(상단바 76, ← 74).
 */
export const ICON_PRESS = {
  inDuration: 0.07,
  growDuration: 0.24,
  growEase: [0.2, 0.8, 0.5, 1] as Bezier,
  minDuration: 0.25,
  outDuration: 0.1,
} as const

/**
 * 칸(rect) 눌림이 누른 자리에서 퍼지는 원(Pressable rectFrom="pointer" 의 기본값). 시간은 초.
 * 근거: video3 k015 친구 탭 내 프로필 줄 누름(f0667~f0676, 칸 x 31..369 · y 54..156, 영상 ±2 — docs/requests/video3-friends.md 3).
 *   y 58·70·140·152 네 줄에서 눌림 색(#f6f6f6)의 오른쪽 끝을 프레임마다 쟀다(f0668 24.649 → f0675 24.770: y152 에서 191 → 225 → 265 → 301 → 331 → 352 → 366 → 370).
 *   왼쪽 끝은 첫 프레임부터 칸 왼쪽(29~31)이다. 모형 "누른 자리에서 반지름 r0 로 시작해, 중심은 칸 가운데로 옮겨 가고 반지름은
 *   칸 반대각선(176.5)까지 커진다(칸 밖은 잘림)" 을 32점에 맞추면 cubic-bezier(0.4, 0, 0.2, 1) · 0.18초 · r0 80(= 다 커진 반지름의 0.45)이
 *   제곱평균 차 2.9 로 가장 작았다(ease-out (0,0,0.58,1) 3.7, 직선 5.1, (0,0,0.2,1) 7.1, 아이콘 곡선 (0.2,0.8,0.5,1) 8.9).
 *   누른 자리는 맞춤으로 (130, 90) — 이름 앞쪽이다.
 * 채팅 목록 줄(video3 k025 f0972 → f0973)은 한 프레임 만에 줄 거의 전체(양끝 7~12 만 빈 둥근 모양)가 다 진한 색으로 칠해지고
 *   나머지 끝이 3프레임(0.05초)에 채워져, 퍼짐이 보이지 않는다 → 이 값은 쓰는 쪽이 고를 때만 쓴다(기본 rect 는 칸 전체가 옅게 나타남).
 */
export const RECT_RIPPLE = {
  startScale: 0.45,
  growDuration: 0.18,
  growEase: [0.4, 0, 0.2, 1] as Bezier,
} as const

/**
 * 토스트(video1 @143.69~143.87 연속 프레임 12장, docs/spec/ui.md 3.7). 크기·위치 변화 없이 불투명도만 오른다.
 * - 나타남: 바탕 사진이 그대로인 동안 프레임(60Hz)마다 거의 같은 양(≈0.05)씩 진해짐 → 직선.
 *   143.874초(시작 0.19초 뒤)에 ≈0.52~0.56 이고, 그 뒤는 화면이 스크롤되어 직접 못 쟀다 → 같은 기울기로 이어 0.33초(추정).
 * - 사라짐: 0.18초 동안 직선으로 옅어진다(video3 쇼핑 홈 토스트 f2093~f2272: 83.33 → 83.51초, docs/requests/video3-shop.md 2).
 *   video1 의 장면은 사라지는 프레임에 화면도 더보기 탭으로 바뀌어 쓸 수 없었다. 나타남은 video3 에서 0.31초 — 지금 값과 1프레임 차이라 그대로.
 *   새 토스트가 오면 앞 토스트는 옅어지지 않고 바로 바뀐다(새 글이 처음부터 다시 나타남 — 기준에 겹친 장면이 없어 정한 것).
 */
export const TOAST = {
  inDuration: 0.33,
  outDuration: 0.18,
} as const
