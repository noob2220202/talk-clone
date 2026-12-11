import { describe, expect, it } from 'vitest'
import { BANNER_REVEAL_AT, BANNER_REVEAL_TRACK, bannerRevealAnimation, bannerRevealAt } from '@/screens/friends/bannerReveal'

describe('다시 들어올 때 배너 나타남(video3 k113)', () => {
  it('표: 시각이 늘고, 옅기 0 → 1, 배율 0.97 → 1 로 줄지 않는다', () => {
    for (let i = 1; i < BANNER_REVEAL_TRACK.length; i++) {
      const [t0, o0, s0] = BANNER_REVEAL_TRACK[i - 1]
      const [t1, o1, s1] = BANNER_REVEAL_TRACK[i]
      expect(t1).toBeGreaterThan(t0)
      expect(o1).toBeGreaterThanOrEqual(o0)
      expect(s1).toBeGreaterThanOrEqual(s0)
    }
    expect(BANNER_REVEAL_TRACK[0]).toEqual([450, 0, 0.97])
    expect(BANNER_REVEAL_TRACK.at(-1)).toEqual([648.4, 1, 1])
  })

  it('검사 캡처가 멈춰 세우는 때의 값(f4420 흰 자리 · f4437 잰 값)', () => {
    expect(BANNER_REVEAL_AT.f4420).toBe(134.5) // f4420 164.766733초 − f4416 164.632267초(83.5 는 f4419 의 값)
    expect(bannerRevealAt(BANNER_REVEAL_AT.f4420).opacity).toBe(0)
    expect(bannerRevealAt(BANNER_REVEAL_AT.f4437)).toEqual({ opacity: 0.736, scale: 0.9925 })
    expect(bannerRevealAt(5000)).toEqual({ opacity: 1, scale: 1 })
  })

  it('흰 자리는 f4429(433.1ms)까지, f4430(452.1ms)은 잰 옅기 0.007', () => {
    expect(bannerRevealAt(433.1).opacity).toBe(0)
    expect(bannerRevealAt(452.1).opacity).toBeCloseTo(0.007, 3)
  })

  it('Web Animations 키프레임: 지연 450 · 길이 198.4 · 끝난 뒤 그대로', () => {
    const { keyframes, timing } = bannerRevealAnimation()
    expect(timing.delay).toBe(450)
    expect(timing.duration).toBeCloseTo(198.4)
    expect(timing.fill).toBe('both')
    expect(keyframes[0]).toEqual({ offset: 0, opacity: 0, transform: 'scale(0.97)' })
    expect(keyframes.at(-1)).toEqual({ offset: 1, opacity: 1, transform: 'scale(1)' })
    // f4437(587.3ms) 은 표의 한 칸이라 그 offset 에 잰 값 그대로 있다
    const f4437 = keyframes.find((k) => Math.abs(Number(k.offset) - (587.3 - 450) / 198.4) < 1e-9)
    expect(f4437).toMatchObject({ opacity: 0.736, transform: 'scale(0.9925)' })
  })
})
