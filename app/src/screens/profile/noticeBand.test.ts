import { describe, expect, it } from 'vitest'
import { BAND_EXIT_SECONDS, BAND_EXIT_TRACK, bandExitKeyframes, noteProfileEditOpened, noticeStartedAt } from '@/screens/profile/noticeBand'

describe('내 프로필 아래 띠가 처음 보인 때', () => {
  it('새로 열면 지금, 편집에서 돌아오면 전의 값(k020 은 띠 없음), 한참 뒤 다시 열면 다시 지금', () => {
    expect(noticeStartedAt(1000)).toBe(1000)
    const close = noteProfileEditOpened()
    // 편집 화면이 아직 떠 있는 동안 내 프로필이 그려짐(화면 바꿈 도중)
    expect(noticeStartedAt(5000)).toBe(1000)
    close(5000)
    // 편집이 막 닫힌 뒤
    expect(noticeStartedAt(5050)).toBe(1000)
    // 한참 뒤 새로 엶
    expect(noticeStartedAt(9000)).toBe(9000)
  })
})

describe('띠가 빠지는 움직임(video3 f0759~f0766)', () => {
  it('잰 프레임 시각마다 잰 자리를 지나고, 끝은 띠 높이만큼(100%)', () => {
    const frames = bandExitKeyframes(2)
    expect(frames[0]).toEqual({ offset: 0, transform: 'translateY(0px)' })
    // f0761(28.6196초): 윗변 1576 = 84u 내려감
    expect(frames[2]?.offset).toBeCloseTo(0.0343 / BAND_EXIT_SECONDS, 6)
    expect(frames[2]?.transform).toBe('translateY(168px)')
    // f0766: 97u, 아직 끝이 아니다
    expect(frames[7]?.transform).toBe('translateY(194px)')
    expect(frames[7]?.offset).toBeLessThan(1)
    expect(frames.at(-1)).toEqual({ offset: 1, transform: 'translateY(100%)' })
    const offsets = frames.map((f) => f.offset ?? 0)
    expect(offsets).toEqual([...offsets].sort((a, b) => a - b))
  })

  it('잰 자리는 아래로만 간다', () => {
    for (let i = 1; i < BAND_EXIT_TRACK.length; i++) {
      const [t0, d0] = BAND_EXIT_TRACK[i - 1]!
      const [t1, d1] = BAND_EXIT_TRACK[i]!
      expect(t1).toBeGreaterThan(t0)
      expect(d1).toBeGreaterThanOrEqual(d0)
    }
  })
})
