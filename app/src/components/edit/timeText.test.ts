// 시계 상태·어긋남을 글로(시계 시트 맨 위, 편집 메뉴의 "시계" 줄)
import { describe, expect, it } from 'vitest'
import { describeClock, formatFullTime, formatOffset } from '@/components/edit/timeText'

describe('timeText', () => {
  it('어긋남을 일·시간·분으로', () => {
    expect(formatOffset(30_000)).toBe('1분 미만')
    expect(formatOffset(3 * 3_600_000 + 2 * 60_000)).toBe('3시간 2분')
    expect(formatOffset(-86_400_000)).toBe('1일')
    expect(formatOffset(86_400_000 + 60_000)).toBe('1일 1분')
  })

  it('시계 상태 한 줄', () => {
    expect(describeClock({ mode: 'real' })).toBe('실제 시각')
    expect(describeClock({ mode: 'frozen', at: 0 })).toBe('멈춤')
    expect(describeClock({ mode: 'shift', offsetMs: 10_000 })).toBe('맞춘 시각에서 흐르는 중')
    expect(describeClock({ mode: 'shift', offsetMs: -3_600_000 })).toBe('맞춘 시각에서 흐르는 중 (실제보다 1시간 느림)')
    expect(describeClock({ mode: 'shift', offsetMs: 86_400_000 })).toBe('맞춘 시각에서 흐르는 중 (실제보다 1일 빠름)')
  })

  it('날짜와 시각을 함께(한국 시간)', () => {
    expect(formatFullTime(new Date(2026, 11, 9, 19, 8).getTime())).toBe('2026년 12월 9일 수요일 오후 7:08')
  })
})
