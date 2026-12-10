import { describe, expect, it } from 'vitest'
import {
  ABOVE_FIRST_LABEL_Y,
  FIRST_LABEL_CENTER,
  LABEL_PITCH,
  fingerPosAt,
  firstRowOfLabels,
  isAboveFirstLabel,
  labelIndexAt,
  neighborOpacity,
} from '@/screens/friends/indexLabels'

describe('색인 막대 계산', () => {
  it('손가락 자리(연속값)와 글자 번호', () => {
    expect(fingerPosAt(FIRST_LABEL_CENTER)).toBe(0)
    expect(fingerPosAt(FIRST_LABEL_CENTER + LABEL_PITCH * 7.25)).toBeCloseTo(7.25)
    expect(fingerPosAt(-100)).toBe(0)
    expect(fingerPosAt(99999)).toBe(18)
    expect(labelIndexAt(FIRST_LABEL_CENTER + LABEL_PITCH * 7.4)).toBe(7)
  })

  it('ㄱ 칸보다 위(막대 밖 포함)', () => {
    expect(ABOVE_FIRST_LABEL_Y).toBeCloseTo(FIRST_LABEL_CENTER - LABEL_PITCH / 2)
    expect(isAboveFirstLabel(ABOVE_FIRST_LABEL_Y - 0.1)).toBe(true)
    expect(isAboveFirstLabel(-50)).toBe(true)
    expect(isAboveFirstLabel(ABOVE_FIRST_LABEL_Y + 0.1)).toBe(false)
  })

  it('이웃 진하기: 잰 점을 지나고 그 사이는 직선, 가까우면 0 · 멀면 1', () => {
    expect(neighborOpacity(0.2)).toBe(0)
    expect(neighborOpacity(1.5)).toBeCloseTo(0.18)
    expect(neighborOpacity(2.5)).toBeCloseTo(0.43)
    expect(neighborOpacity(3)).toBeCloseTo((0.43 + 0.78) / 2)
    expect(neighborOpacity(4.5)).toBe(1)
    expect(neighborOpacity(9)).toBe(1)
  })

  it('글자마다 첫 줄(한글 순서는 lib/hangul 의 색인 글자 순서)', () => {
    const rows = firstRowOfLabels(['가람', '나무', '사과', 'Apple', '7번'])
    expect(rows.slice(0, 8)).toEqual([0, 1, 2, 2, 2, 2, 2, 3])
    expect(rows[14]).toBe(3) // A
    expect(rows[18]).toBe(4) // #
  })
})
