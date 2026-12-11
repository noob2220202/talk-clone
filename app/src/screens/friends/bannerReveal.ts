/*
 * 친구 탭에 다시 들어올 때 맨 위 광고 배너가 늦게 나타나는 모습(video3 k113, f4416~f4442 — docs/spec/friends.md 9.8).
 * 검사용 플래그 friendsLoading='banner-v3' 일 때만 쓴다. 평소에는 배너가 바로 보인다(기본 동작 그대로).
 *
 * 잰 방법: 다 나타난 프레임 f4442 를 배너 가운데(360, 355.5)를 기준으로 s 배 한 뒤 흰 바탕 위 옅기 a 로 섞어
 * 각 프레임(배너 안 40,270,640,170)과 가장 잘 맞는 s · a 를 찾았다(최소제곱, s 는 0.0025 간격). 시각은 reference/video3/frame-times.csv,
 * 탭이 처음 보인 프레임 f4416(164.632초)을 0 으로 잰 ms(csv 의 n 번째 줄 = f(n−1): f4420 은 4421번째 줄). 영상(480 폭 → 720) 값이라 ±2.
 *   - f4416(0) ~ f4429(433.1): 배너 자리(30..690 × 262..449) 화소가 모두 #ffffff(f4420 = 134.5 도). 업데이트 프로필 · 생일 구역은 처음부터 그대로.
 *   - f4430(452.1) a 0.007(그 자리 화소의 85.0% 만 #ffffff, 가장 어두운 밝기 252) → f4441(648.4) a 1.000:
 *     가운데를 기준으로 0.97 배 → 1 배로 커지며 짙어진다. 옮김(가운데 자리 바뀜)은 없다.
 *     배율 없이 옅기만으로 맞추면 남는 차(rms)가 f4435 에서 13.1 인데 배율을 넣으면 2.6 이다.
 *   - 시작 배율 0.97 은 f4432 ~ f4440 의 직선을 450ms 로 늘린 값이다(옅기가 0.14 아래인 f4430 · f4431 은 배율이 잘 정해지지 않는다).
 * 사이는 직선으로 잇는다(곡선 이름을 붙이지 않음 — 잰 표 그대로).
 */

/** [탭이 보인 뒤 ms, 옅기(opacity), 배율] — 맨 앞은 나타나기 시작하는 때(그 전은 옅기 0) */
export const BANNER_REVEAL_TRACK: readonly (readonly [number, number, number])[] = [
  [450, 0, 0.97],
  [468.3, 0.062, 0.9725],
  [486.3, 0.138, 0.975],
  [506.2, 0.243, 0.9775],
  [525.3, 0.365, 0.9825],
  [551.2, 0.491, 0.985],
  [571.0, 0.62, 0.99],
  [587.3, 0.736, 0.9925],
  [600.4, 0.832, 0.995],
  [615.9, 0.91, 0.9975],
  [632.4, 0.947, 1],
  [648.4, 1, 1],
]

/** 검사 캡처가 멈춰 세우는 때(ms, f4416 부터): f4420(164.766733초) = 흰 자리, f4437(165.219600초) = 옅기 0.736 · 배율 0.9925 */
export const BANNER_REVEAL_AT = { f4420: 134.5, f4437: 587.3 } as const

/** Web Animations 에 넘길 키프레임과 시간(지연 = 흰 자리로 있는 시간) */
export function bannerRevealAnimation(): { keyframes: Keyframe[]; timing: KeyframeAnimationOptions } {
  const start = BANNER_REVEAL_TRACK[0][0]
  const end = BANNER_REVEAL_TRACK[BANNER_REVEAL_TRACK.length - 1][0]
  return {
    keyframes: BANNER_REVEAL_TRACK.map(([t, opacity, scale]) => ({
      offset: (t - start) / (end - start),
      opacity,
      transform: `scale(${scale})`,
    })),
    timing: { delay: start, duration: end - start, fill: 'both', easing: 'linear' },
  }
}

/** 표의 t(ms) 값(사이는 직선, 시작 전 옅기 0 · 배율 시작 값, 끝난 뒤 끝 값) — 시험과 문서용 */
export function bannerRevealAt(t: number): { opacity: number; scale: number } {
  const track = BANNER_REVEAL_TRACK
  if (t <= track[0][0]) return { opacity: track[0][1], scale: track[0][2] }
  for (let i = 1; i < track.length; i++) {
    const [t1, o1, s1] = track[i]
    if (t <= t1) {
      const [t0, o0, s0] = track[i - 1]
      const k = (t - t0) / (t1 - t0)
      return { opacity: o0 + (o1 - o0) * k, scale: s0 + (s1 - s0) * k }
    }
  }
  const last = track[track.length - 1]
  return { opacity: last[1], scale: last[2] }
}
