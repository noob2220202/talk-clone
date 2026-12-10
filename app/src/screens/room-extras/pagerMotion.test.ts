import { describe, expect, it } from 'vitest'
import { DECEL_EASE, FRAME_S, pagerMotion } from '@/screens/room-extras/pagerMotion'

/** 3차 베지어 y(x) */
function bezierAt([x1, y1, x2, y2]: [number, number, number, number], x: number) {
  let lo = 0
  let hi = 1
  const bx = (t: number) => 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t ** 2 * (1 - t) + t ** 3
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2
    if (bx(m) < x) lo = m
    else hi = m
  }
  const t = (lo + hi) / 2
  return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t ** 2 * (1 - t) + t ** 3
}

describe('pagerMotion', () => {
  it('감속 곡선은 1 − (1 − t)² 와 같다', () => {
    for (const x of [0.1, 0.25, 0.5, 0.8]) expect(bezierAt(DECEL_EASE, x)).toBeCloseTo(1 - (1 - x) ** 2, 4)
  })

  it('한 쪽은 처음부터 감속, 약 0.18초', () => {
    const m = pagerMotion(1440, 2160)
    expect(m.keyframes).toEqual([1440, 2160])
    expect(m.duration).toBeCloseTo(0.1795, 3)
  })

  it('두 쪽도 처음부터 감속, 약 0.36초', () => {
    const m = pagerMotion(0, 1440)
    expect(m.keyframes).toEqual([0, 1440])
    expect(m.duration).toBeCloseTo(0.359, 3)
  })

  it('세 쪽은 곧게 4프레임 간 뒤 남은 거리를 감속(video2 발견→검색: 곧은 구간 끝 1367 남음)', () => {
    const m = pagerMotion(2160, 0)
    expect(m.keyframes).toHaveLength(3)
    expect(2160 - m.keyframes[1]).toBeCloseTo(796.7, 0)
    expect(m.times[1] * m.duration).toBeCloseTo(4 * FRAME_S, 5)
    expect(m.ease[0]).toBe('linear')
    expect(m.duration).toBeCloseTo(0.4067, 3)
  })

  it('움직이는 중에 다시 누르면 지금 자리에서 다시 잰다', () => {
    const m = pagerMotion(1000, 0)
    expect(m.keyframes).toEqual([1000, 0])
  })

  it('같은 자리면 길이 0', () => {
    expect(pagerMotion(720, 720).duration).toBe(0)
  })
})
