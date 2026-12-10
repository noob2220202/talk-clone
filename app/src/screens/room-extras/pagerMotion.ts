/*
 * 이모티콘 패널 탭 내용 띠의 움직임(video2 원본 프레임에서 잰 탭 바꿈 네 번에 맞춘 모형 — docs/spec/room-extras.md 3.2절).
 *   남은 거리가 두 쪽(1440)보다 길면 초당 SCROLL_SPEED 로 곧게 간다. 60Hz 프레임마다 남은 거리를 보고, 두 쪽 이하가 된 프레임부터
 *   남은 거리를 1 − (1 − t)² 로 줄인다. 감속 길이 = 남은 거리 ÷ (DECEL_RATIO × SCROLL_SPEED)
 *   → 감속 첫 속도 = 곧은 속도 × 0.671(잰 값: 3칸 바꿈 곧은 구간 프레임당 약 200 → 감속 첫 프레임 133).
 *   맞춤값: SCROLL_SPEED 11950, 네 번 함께 오차 2.85u(1쪽 두 번 · 2쪽 · 3쪽).
 */

/** 쪽 하나의 폭(u) */
export const PAGE_U = 720
/** 곧게 갈 때 속도(u/초, 맞춤값) */
export const SCROLL_SPEED = 11950
/** 감속 길이 = 남은 거리 ÷ (이 값 × 곧은 속도) */
export const DECEL_RATIO = 0.3356
/** 남은 거리가 이보다 길면 곧게 간다(두 쪽) */
export const NEAR_U = 2 * PAGE_U
/** 화면 한 프레임(60Hz) */
export const FRAME_S = 1 / 60
/** 1 − (1 − t)² 를 그대로 나타내는 3차 베지어 */
export const DECEL_EASE: [number, number, number, number] = [1 / 3, 2 / 3, 2 / 3, 1]

export type PagerMotion = {
  keyframes: number[]
  times: number[]
  ease: ('linear' | [number, number, number, number])[]
  duration: number
}

/** from → to(띠가 밀린 양, u) 움직임. 같은 자리면 길이 0 */
export function pagerMotion(from: number, to: number): PagerMotion {
  const dist = Math.abs(to - from)
  const dir = Math.sign(to - from)
  if (dist === 0) return { keyframes: [to, to], times: [0, 1], ease: [DECEL_EASE], duration: 0 }
  const step = SCROLL_SPEED * FRAME_S
  const frames = dist > NEAR_U ? Math.ceil((dist - NEAR_U) / step) : 0
  const straight = frames * step
  const straightTime = frames * FRAME_S
  const decelTime = (dist - straight) / (DECEL_RATIO * SCROLL_SPEED)
  if (frames === 0) return { keyframes: [from, to], times: [0, 1], ease: [DECEL_EASE], duration: decelTime }
  const duration = straightTime + decelTime
  return {
    keyframes: [from, from + dir * straight, to],
    times: [0, straightTime / duration, 1],
    ease: ['linear', DECEL_EASE],
    duration,
  }
}
