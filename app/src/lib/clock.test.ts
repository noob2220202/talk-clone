import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  bumpClock,
  getClockState,
  isClockState,
  now,
  setClockState,
  setClockTo,
  subscribeClock,
  useClockState,
  useNow,
  useNowPick,
} from '@/lib/clock'
import { formatListTime, formatPostTime, monthDayKey } from '@/lib/time'

// 캡처 고정 시각(tools/config.json 의 fixedTime). 테스트는 Asia/Seoul 로 돈다(vitest.config.ts).
const FIXED = Date.parse('2026-12-09T19:08:00+09:00')
const MINUTE = 60_000
const DAY = 86_400_000

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(FIXED)
  setClockState({ mode: 'real' })
})
afterEach(() => {
  vi.useRealTimers()
})

describe('세 상태', () => {
  it('real: now() 는 Date.now() 와 같다(캡처의 고정 시각이 그대로 나온다)', () => {
    expect(getClockState()).toEqual({ mode: 'real' })
    expect(now()).toBe(Date.now())
    vi.advanceTimersByTime(5 * MINUTE)
    expect(now()).toBe(FIXED + 5 * MINUTE)
  })
  it('shift: 원하는 시각에서 실제처럼 흐른다', () => {
    const target = Date.parse('2026-12-08T21:00:00+09:00')
    setClockTo(target, true)
    expect(getClockState()).toEqual({ mode: 'shift', offsetMs: target - FIXED })
    expect(now()).toBe(target)
    vi.advanceTimersByTime(3 * MINUTE)
    expect(now()).toBe(target + 3 * MINUTE)
  })
  it('frozen: 그 시각에 멈춘다', () => {
    const target = Date.parse('2026-12-08T21:00:00+09:00')
    setClockTo(target, false)
    expect(getClockState()).toEqual({ mode: 'frozen', at: target })
    vi.advanceTimersByTime(3 * MINUTE)
    expect(now()).toBe(target)
  })
})

describe('bumpClock', () => {
  it('frozen 은 멈춘 시각을 옮긴다', () => {
    setClockTo(FIXED, false)
    bumpClock(10 * MINUTE)
    expect(getClockState()).toEqual({ mode: 'frozen', at: FIXED + 10 * MINUTE })
  })
  it('shift 는 어긋남을 옮긴다', () => {
    setClockState({ mode: 'shift', offsetMs: -DAY })
    bumpClock(MINUTE)
    expect(getClockState()).toEqual({ mode: 'shift', offsetMs: -DAY + MINUTE })
    expect(now()).toBe(FIXED - DAY + MINUTE)
  })
  it('real 에서 건너뛰면 그만큼 어긋나 흐르는 shift 가 된다', () => {
    bumpClock(DAY)
    expect(getClockState()).toEqual({ mode: 'shift', offsetMs: DAY })
    expect(now()).toBe(FIXED + DAY)
  })
})

describe('구독', () => {
  it('바뀔 때만 알린다(같은 상태를 다시 넣으면 조용하다)', () => {
    const listener = vi.fn()
    const stop = subscribeClock(listener)
    setClockState({ mode: 'real' })
    expect(listener).not.toHaveBeenCalled()
    setClockState({ mode: 'frozen', at: 1 })
    setClockState({ mode: 'frozen', at: 1 })
    expect(listener).toHaveBeenCalledTimes(1)
    stop()
    setClockState({ mode: 'real' })
    expect(listener).toHaveBeenCalledTimes(1)
  })
  it('넘긴 객체를 밖에서 고쳐도 시계는 바뀌지 않는다', () => {
    const s = { mode: 'frozen' as const, at: 5 }
    setClockState(s)
    s.at = 99
    expect(now()).toBe(5)
  })
  it('isClockState: 저장소·백업에서 읽은 값 확인', () => {
    expect(isClockState({ mode: 'real' })).toBe(true)
    expect(isClockState({ mode: 'shift', offsetMs: -5 })).toBe(true)
    expect(isClockState({ mode: 'frozen', at: FIXED })).toBe(true)
    expect(isClockState({ mode: 'frozen' })).toBe(false)
    expect(isClockState({ mode: 'shift', offsetMs: 'x' })).toBe(false)
    expect(isClockState({ mode: 'later' })).toBe(false)
    expect(isClockState(null)).toBe(false)
  })
})

describe('훅', () => {
  it('useNow: 시계 상태가 바뀌면 바로 다시 그린다', () => {
    const { result } = renderHook(() => useNow())
    expect(result.current).toBe(FIXED)
    const target = Date.parse('2026-12-08T21:00:00+09:00')
    act(() => setClockTo(target, false))
    expect(result.current).toBe(target)
    act(() => bumpClock(MINUTE))
    expect(result.current).toBe(target + MINUTE)
  })
  it('useNow: tickMs 마다 다시 그린다', () => {
    const renders = vi.fn()
    const { result } = renderHook(() => {
      renders()
      return useNow(1000)
    })
    const before = renders.mock.calls.length
    act(() => vi.advanceTimersByTime(1000))
    expect(renders.mock.calls.length).toBeGreaterThan(before)
    expect(result.current).toBe(FIXED + 1000)
  })
  it('useNowPick: 뽑은 값이 바뀔 때만 다시 그린다', () => {
    const renders = vi.fn()
    const { result } = renderHook(() => {
      renders()
      return useNowPick(monthDayKey, 1000)
    })
    expect(result.current).toBe('12-09')
    const before = renders.mock.calls.length
    act(() => vi.advanceTimersByTime(5000)) // 같은 날: 다시 그리지 않는다
    expect(renders.mock.calls.length).toBe(before)
    act(() => bumpClock(DAY)) // 다음 날로
    expect(result.current).toBe('12-10')
    expect(renders.mock.calls.length).toBeGreaterThan(before)
  })
  it('useClockState', () => {
    const { result } = renderHook(() => useClockState())
    act(() => setClockTo(FIXED, false))
    expect(result.current).toEqual({ mode: 'frozen', at: FIXED })
  })
})

describe('시각 표기의 기본 "지금" = 시계', () => {
  const yesterday = Date.parse('2026-12-08T21:57:00+09:00')
  it('시계가 real 이면 예전(Date.now())과 똑같다', () => {
    expect(formatListTime(yesterday)).toBe(formatListTime(yesterday, Date.now()))
    expect(formatListTime(yesterday)).toBe('어제')
    expect(formatPostTime(yesterday)).toBe(formatPostTime(yesterday, Date.now()))
  })
  it('시계를 하루 뒤로 맞추면 "어제" 가 날짜로 바뀐다', () => {
    bumpClock(DAY)
    expect(formatListTime(yesterday)).toBe('12월 8일')
    expect(formatPostTime(yesterday)).toBe('2일 전')
  })
})
