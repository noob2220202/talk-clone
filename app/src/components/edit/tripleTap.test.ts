// 숨은 트리거의 3번 누름 판정(docs/EDITING.md 1절: 0.8초 안에 3번, 누름 사이 0.4초 미만)
import { describe, expect, it } from 'vitest'
import { registerTap, TRIPLE_TAP, type TapRule } from '@/components/edit/tripleTap'

/** 누른 시각들을 차례로 넣고, 누를 때마다 판정 결과를 돌려준다 */
function run(times: number[], rule: TapRule = TRIPLE_TAP): boolean[] {
  let taps: number[] = []
  return times.map((t) => {
    const r = registerTap(taps, t, rule)
    taps = r.taps
    return r.triggered
  })
}

describe('registerTap', () => {
  it('빠른 3번(사이 0.2초)이면 세 번째에서 켜진다', () => {
    expect(run([1000, 1200, 1400])).toEqual([false, false, true])
  })

  it('사이가 0.4초 미만이면 된다(0.399초)', () => {
    expect(run([0, 399, 798])).toEqual([false, false, true])
  })

  it('사이가 딱 0.4초면 새로 센다', () => {
    expect(run([0, 400, 600])).toEqual([false, false, false])
    // 400 에서 새로 셌으므로 400·600 다음 한 번 더 빠르게 누르면 켜진다
    expect(run([0, 400, 600, 800])).toEqual([false, false, false, true])
  })

  it('느린 누름(0.5초 간격)은 몇 번을 눌러도 안 켜진다', () => {
    expect(run([0, 500, 1000, 1500, 2000])).toEqual([false, false, false, false, false])
  })

  it('켜진 뒤 기록을 비운다: 4번째 누름은 다시 처음부터 센다', () => {
    expect(run([0, 100, 200, 300, 400, 500])).toEqual([false, false, true, false, false, true])
  })

  it('두 번 누르고 쉬었다가 세 번 누르면 마지막 셋으로 켜진다', () => {
    expect(run([0, 100, 1000, 1100, 1200])).toEqual([false, false, false, false, true])
  })

  it('시각이 거꾸로 가면(다른 시계의 값이 섞임) 새로 센다', () => {
    expect(run([1000, 1100, 500, 600])).toEqual([false, false, false, false])
  })

  it('전체 길이 조건도 따로 지킨다(사이 조건을 넓힌 규칙)', () => {
    const wide: TapRule = { count: 3, windowMs: 800, gapMs: 1000 }
    // 사이 0.5초씩이면 사이 조건은 맞지만 3번이 1초에 걸쳐 있어 안 된다
    expect(run([0, 500, 1000], wide)).toEqual([false, false, false])
    // 그다음 0.3초 뒤 누르면 500·1000·1300 이 0.8초 안이라 된다
    expect(run([0, 500, 1000, 1300], wide)).toEqual([false, false, false, true])
  })
})
