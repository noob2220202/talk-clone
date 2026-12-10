/*
 * 내 프로필 아래 띠(MyNoticeBand)가 처음 보인 때. 프로필 편집에서 돌아올 때는 "밑에 있던 내 프로필이 그대로 다시 보이는" 것처럼
 * 전의 값을 이어 쓴다(video3 k020 — 편집에서 돌아온 내 프로필에는 띠가 없다).
 * "돌아온 것"의 판정: 내 프로필이 그려질 때 편집 화면이 아직 떠 있거나(화면 바꿈 도중), 막 닫혔으면(RETURN_WINDOW_MS 안).
 * 시각은 performance.now(ms) — 고정 시계(캡처)·편집 메뉴의 시계와 상관없이 흐르는 값.
 */

/** 편집이 닫히고 이 시간 안에 내 프로필이 열리면 "편집에서 돌아온 것"으로 본다(주소가 바로 바뀌므로 넉넉한 값) */
const RETURN_WINDOW_MS = 1000

let shownAt = 0
let editMounted = 0
let editClosedAt = Number.NEGATIVE_INFINITY

/** 프로필 편집 화면이 뜰 때 부른다(ProfileEditPage 의 layout effect). 돌려준 함수는 닫힐 때 부른다 */
export function noteProfileEditOpened(): (at?: number) => void {
  editMounted += 1
  return (at = performance.now()) => {
    editMounted = Math.max(0, editMounted - 1)
    editClosedAt = at
  }
}

/** 띠가 처음 보인 때. 편집에서 돌아온 것이면 전의 값, 아니면 지금 */
export function noticeStartedAt(now: number = performance.now()): number {
  if (editMounted > 0 || now - editClosedAt < RETURN_WINDOW_MS) return shownAt
  shownAt = now
  return now
}

/**
 * 띠가 보이는 시간: 처음 보인 f0704(25.3988초)부터 마지막으로 제자리에 있던 f0759(28.5854초)까지.
 * 내리는 까닭(시간이 다 돼서인지, 프로필 편집을 누르려고 손을 대서인지)은 기준에 없다(미확인) → 시간으로 내린다.
 */
export const BAND_SHOW_MS = 3186.5

/**
 * 띠가 아래로 빠지는 움직임(video3 f0759~f0766): [f0759 부터 지난 초, 윗변이 1492 에서 내려간 u].
 * 읽은 방법: probe col x=100(720 기준). 바탕(#78858e)과 띠(#454d54) 사이 경계 화소가 섞인 정도로 경계를 0.1u 까지 읽고 반올림.
 * 시각은 reference/video3/frame-times.csv. 같은 자리가 두 프레임 이어진 곳(f0762·f0763, f0764·f0765)도 잰 그대로 둔다.
 * 빠르게(약 2,500u/s) 84u 를 간 뒤 갑자기 느려진다(f0762~f0766 평균 약 124u/s).
 */
export const BAND_EXIT_TRACK: readonly (readonly [seconds: number, drop: number])[] = [
  [0, 0], // f0759 28.5854
  [0.0173, 40], // f0760 28.6027
  [0.0343, 84], // f0761 28.6196
  [0.0463, 88], // f0762 28.6317
  [0.0608, 88], // f0763 28.6461
  [0.0833, 91], // f0764 28.6687
  [0.1008, 91], // f0765 28.6862
  [0.1188, 97], // f0766 28.7042 — 띠가 아직 11u 보인다
]

/**
 * 끝난 때는 미확인: f0767(28.7269)부터 다음 화면(프로필 편집)으로 바뀌는 그림이 겹쳐 띠 자리를 읽을 수 없다.
 * 앱은 f0762~f0766 의 평균 빠르기(9u / 0.0725초)로 남은 길이(띠 높이 108 − 97 = 11u)를 간다고 정했다 → 약 0.207초.
 */
export const BAND_EXIT_SECONDS = 0.1188 + (108 - 97) / (9 / 0.0725)

/** 위 자리표를 Web Animations 키프레임으로(자리 사이는 곧게 잇는다). unitPx = 1u 의 px */
export function bandExitKeyframes(unitPx: number): Keyframe[] {
  return [
    ...BAND_EXIT_TRACK.map(([seconds, drop]) => ({ offset: seconds / BAND_EXIT_SECONDS, transform: `translateY(${drop * unitPx}px)` })),
    { offset: 1, transform: 'translateY(100%)' },
  ]
}
