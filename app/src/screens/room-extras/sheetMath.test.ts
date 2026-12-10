import { describe, expect, it } from 'vitest'
import { clampOffset, dimRatio, settleStop, sheetStops } from '@/screens/room-extras/sheetMath'

// 1u = 1px 로 친 값: 시트 상자 = 상태바(48) 아래 ~ 화면 아래 = 1552, 반 높이에서 보이는 높이 793, 전체 높이의 위 틈 4
const stops = sheetStops(1552, 793, 4)

describe('sheetStops', () => {
  it('전체 = 위 틈, 반 = 상자 높이에서 보이는 높이를 뺀 자리, 닫힘 = 상자 높이', () => {
    expect(stops).toEqual({ full: 4, half: 759, closed: 1552 })
    // 반 높이 윗변 = 48 + 759 = 807(#11), 전체 윗변 = 48 + 4 = 52(video2 @17.4·@18.1 52.1~52.3)
    expect(48 + stops.half).toBe(807)
    expect(48 + stops.full).toBe(52)
  })
  it('위 틈을 주지 않으면 0', () => {
    expect(sheetStops(1547.5, 793)).toEqual({ full: 0, half: 754.5, closed: 1547.5 })
  })
  it('시트가 반 높이보다 낮으면 반 = 전체', () => {
    expect(sheetStops(500, 793, 4).half).toBe(4)
  })
})

describe('clampOffset', () => {
  it('전체 위·닫힘 아래로는 못 간다', () => {
    expect(clampOffset(-20, stops)).toBe(4)
    expect(clampOffset(2000, stops)).toBe(1552)
    expect(clampOffset(300, stops)).toBe(300)
  })
})

describe('settleStop', () => {
  it('천천히 놓으면 가까운 단계', () => {
    expect(settleStop(300, 0, stops, 0.6)).toBe('full')
    expect(settleStop(700, 0.1, stops, 0.6)).toBe('half')
    expect(settleStop(1300, -0.1, stops, 0.6)).toBe('closed')
  })
  it('빠르게 놓으면 다음 단계', () => {
    expect(settleStop(323, 1.2, stops, 0.6)).toBe('half')
    expect(settleStop(800, 1.2, stops, 0.6)).toBe('closed')
  })
  it('빠르게 위로 놓으면 다음 위 단계', () => {
    expect(settleStop(900, -1.2, stops, 0.6)).toBe('half')
    expect(settleStop(700, -1.2, stops, 0.6)).toBe('full')
    expect(settleStop(4, -1.2, stops, 0.6)).toBe('full')
  })
})

describe('dimRatio', () => {
  it('반 높이와 그 위에서는 1, 내려가면 보이는 높이에 비례(#12: 윗변 1083 → 0.33/0.5)', () => {
    expect(dimRatio(stops.half, stops, 793)).toBe(1)
    expect(dimRatio(stops.full, stops, 793)).toBe(1)
    // 윗변 1083 = 보이는 높이 517
    expect(dimRatio(stops.closed - 517, stops, 793)).toBeCloseTo(0.652, 3)
    expect(dimRatio(stops.closed, stops, 793)).toBe(0)
  })
})
