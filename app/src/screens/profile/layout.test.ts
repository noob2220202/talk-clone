import { describe, expect, it } from 'vitest'
import { boxTop, FOLD_AT, gridHeight, heroPlaces, nextFolded, UNFOLD_AT } from '@/screens/profile/layout'

describe('머리줄 접힘(video3 k094~k098)', () => {
  it('펼친 채로 올릴 때: f3763 1131.5 는 그대로, f3764 1206.5 는 접힘', () => {
    expect(nextFolded(false, 1131.5)).toBe(false)
    expect(nextFolded(false, 1206.5)).toBe(true)
    expect(nextFolded(false, FOLD_AT)).toBe(true)
  })

  it('접힌 채로 내릴 때: f3845~f3848(800 · 577 · 368 · 147)은 그대로, f3849(−1)에서 펼침', () => {
    for (const top of [800, 577, 368, 147]) expect(nextFolded(true, top)).toBe(true)
    expect(nextFolded(true, -1)).toBe(false)
    expect(nextFolded(true, UNFOLD_AT)).toBe(false)
  })

  it('두 자리 사이에서는 지금 꼴을 그대로 둔다', () => {
    expect(nextFolded(false, 600)).toBe(false)
    expect(nextFolded(true, 600)).toBe(true)
  })
})

describe('세로 배치(#04 · #19 · #20)', () => {
  it('단추 상자 윗변: 친구 914, 나(두 줄) 826', () => {
    expect(boxTop(1)).toBe(914)
    expect(boxTop(2)).toBe(826)
  })

  it('사진 윗변: #19 692.5, #04 604.5, 상태 메시지가 있으면 30 위(#20 662.5)', () => {
    expect(heroPlaces(1, false).avatarTop).toBe(692.5)
    expect(heroPlaces(2, false).avatarTop).toBe(604.5)
    expect(heroPlaces(1, true).avatarTop).toBe(662.5)
  })

  it('게시물 격자 높이: 줄마다 319, 사이 2', () => {
    expect(gridHeight(0)).toBe(0)
    expect(gridHeight(3)).toBe(319)
    expect(gridHeight(4)).toBe(640)
    expect(gridHeight(13)).toBe(5 * 319 + 4 * 2)
  })
})
