import { describe, expect, it } from 'vitest'
import { bundleRows } from '@/screens/room/bundleLayout'

describe('bundleRows', () => {
  it('3장 이하는 한 줄', () => {
    expect(bundleRows(2)).toEqual([2])
    expect(bundleRows(3)).toEqual([3])
  })
  it('외톨이 칸이 없다', () => {
    expect(bundleRows(4)).toEqual([2, 2])
    expect(bundleRows(5)).toEqual([2, 3])
    expect(bundleRows(7)).toEqual([2, 2, 3])
    expect(bundleRows(9)).toEqual([3, 3, 3])
  })
  it('합은 늘 n', () => {
    for (let n = 1; n <= 30; n++) expect(bundleRows(n).reduce((a, b) => a + b, 0)).toBe(n)
  })
})
