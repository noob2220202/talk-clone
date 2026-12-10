import { describe, expect, it } from 'vitest'
import { daysBefore, formatClock, formatDateChip, formatDateDivider, formatListTime, formatPostTime, monthDayKey } from '@/lib/time'

// 캡처 고정 시각(tools/config.json 의 fixedTime). 테스트는 Asia/Seoul 로 돈다(vitest.config.ts).
const NOW = Date.parse('2026-12-09T19:08:00+09:00')
const kst = (s: string) => Date.parse(`${s}+09:00`)

describe('formatClock', () => {
  it('기준에 보이는 시각 모양', () => {
    expect(formatClock(kst('2026-12-09T14:03:00'))).toBe('오후 2:03')
    expect(formatClock(kst('2026-12-09T08:43:00'))).toBe('오전 8:43')
    expect(formatClock(kst('2026-12-08T21:57:00'))).toBe('오후 9:57')
    expect(formatClock(kst('2026-07-15T11:22:00'))).toBe('오전 11:22')
  })
  it('정오·자정은 12 로 쓴다(기준에서 미확인)', () => {
    expect(formatClock(kst('2026-12-09T12:05:00'))).toBe('오후 12:05')
    expect(formatClock(kst('2026-12-09T00:05:00'))).toBe('오전 12:05')
  })
})

describe('formatListTime (캡처 시각 기준)', () => {
  it('오늘은 시각', () => {
    expect(formatListTime(kst('2026-12-09T14:03:00'), NOW)).toBe('오후 2:03')
    expect(formatListTime(kst('2026-12-09T00:00:00'), NOW)).toBe('오전 12:00')
  })
  it('어제', () => {
    expect(formatListTime(kst('2026-12-08T21:57:00'), NOW)).toBe('어제')
    expect(formatListTime(kst('2026-12-08T00:00:00'), NOW)).toBe('어제')
  })
  it('올해의 그 전은 "M월 D일"', () => {
    expect(formatListTime(kst('2026-12-07T23:59:00'), NOW)).toBe('12월 7일')
    expect(formatListTime(kst('2026-08-06T17:38:00'), NOW)).toBe('8월 6일')
    expect(formatListTime(kst('2026-01-01T09:00:00'), NOW)).toBe('1월 1일')
  })
  it('작년 이전은 "YYYY.MM.DD" (1년이 안 지났어도 해가 다르면)', () => {
    expect(formatListTime(kst('2025-12-15T10:00:00'), NOW)).toBe('2025.12.15')
    expect(formatListTime(kst('2025-07-10T10:00:00'), NOW)).toBe('2025.07.10')
  })
  it('새해 첫날의 어제는 "어제"', () => {
    expect(formatListTime(kst('2025-12-31T23:00:00'), kst('2026-01-01T09:00:00'))).toBe('어제')
  })
})

describe('날짜 칩·구분줄', () => {
  it('video2 의 날짜 칩', () => {
    expect(formatDateChip(kst('2026-12-08T21:50:00'))).toBe('2026. 12. 08. 화')
  })
  it('video1 t121 의 구분줄', () => {
    expect(formatDateDivider(kst('2026-07-15T11:22:00'))).toBe('2026년 7월 15일 수요일')
  })
})

describe('보조 함수', () => {
  it('daysBefore', () => {
    expect(daysBefore(kst('2026-12-09T00:00:00'), NOW)).toBe(0)
    expect(daysBefore(kst('2026-12-07T23:00:00'), NOW)).toBe(2)
  })
  it('monthDayKey', () => {
    expect(monthDayKey(NOW)).toBe('12-09')
  })
})

describe('formatPostTime (소식 게시물, 캡처 시각 기준)', () => {
  it('기준에서 본 표기: 3일 전 / 11월 27일 / 11월 24일', () => {
    expect(formatPostTime(kst('2026-12-06T21:40:00'), NOW)).toBe('3일 전')
    expect(formatPostTime(kst('2026-11-27T18:20:00'), NOW)).toBe('11월 27일')
    expect(formatPostTime(kst('2026-11-24T12:05:00'), NOW)).toBe('11월 24일')
  })
  it('정한 경계: 오늘은 시각, 6일 전까지 "N일 전", 7일 전부터 날짜', () => {
    expect(formatPostTime(kst('2026-12-09T14:03:00'), NOW)).toBe('오후 2:03')
    expect(formatPostTime(kst('2026-12-08T23:00:00'), NOW)).toBe('1일 전')
    expect(formatPostTime(kst('2026-12-03T09:00:00'), NOW)).toBe('6일 전')
    expect(formatPostTime(kst('2026-12-02T09:00:00'), NOW)).toBe('12월 2일')
    expect(formatPostTime(kst('2025-12-15T09:00:00'), NOW)).toBe('2025.12.15')
  })
})
