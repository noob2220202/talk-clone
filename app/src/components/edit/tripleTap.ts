/*
 * 숨은 트리거의 "빠르게 3번 누름" 판정(docs/EDITING.md 1절). 부품(EditTrigger)과 떼어 둔 순수 함수라 테스트로 확인한다.
 *
 * 규칙: 3번을 0.8초 안에 누르고, 누름과 누름 사이는 0.4초 미만이어야 한다.
 *   - 사이가 0.4초 이상 벌어지면 그 누름부터 새로 센다.
 *   - 3번이 되면 판정하고 기록을 비운다. 그래서 4번째 누름이 바로 또 판정되지 않는다(다시 3번을 눌러야 한다).
 *   - 사이가 모두 0.4초 미만이면 3번의 전체 길이는 저절로 0.8초 미만이 된다. 그래도 두 조건을 모두 적어 두는 것은
 *     값 하나만 바꿨을 때 다른 조건이 사라지지 않게 하려는 것이다.
 * 시각은 ms. 부품은 누름 이벤트의 timeStamp 를 넘긴다(가상 시계 now() 나 Date.now() 를 쓰지 않는 까닭: 캡처 도구가
 * Date.now() 를 한 시각에 고정하고, 편집 모드의 가상 시계는 멈춰 있을 수 있다. 누름 사이의 실제 시간을 재야 한다).
 */

export type TapRule = {
  /** 몇 번 누르면 판정하나 */
  count: number
  /** 첫 누름부터 마지막 누름까지(ms) 이 안이어야 한다 */
  windowMs: number
  /** 누름과 누름 사이(ms)가 이보다 짧아야 한다 */
  gapMs: number
}

export const TRIPLE_TAP: Readonly<TapRule> = { count: 3, windowMs: 800, gapMs: 400 }

export type TapResult = {
  /** 다음 누름 때 넘길 기록 */
  taps: number[]
  /** 이번 누름으로 3번 누름이 되었는가 */
  triggered: boolean
}

/** 지금까지의 누름 기록(prev)에 새 누름(at, ms)을 더하고 판정한다 */
export function registerTap(prev: readonly number[], at: number, rule: Readonly<TapRule> = TRIPLE_TAP): TapResult {
  const last = prev.at(-1)
  // 앞 누름과 사이가 벌어졌으면(또는 시각이 거꾸로 가면) 이 누름부터 새로 센다
  const continues = last !== undefined && at >= last && at - last < rule.gapMs
  const taps = continues ? [...prev, at] : [at]
  // 전체 길이 조건: 첫 누름에서 너무 멀어진 앞쪽 누름은 버린다
  const recent = taps.filter((t) => at - t <= rule.windowMs)
  if (recent.length >= rule.count) return { taps: [], triggered: true }
  return { taps: recent, triggered: false }
}
