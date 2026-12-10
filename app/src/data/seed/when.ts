/**
 * [담당: data] 더미의 시각을 "심는 날 기준 며칠 전, 몇 시 몇 분"으로 적는다.
 * 캡처는 2026-12-09 19:08(한국 시간)에 고정되므로 when(2, '22:10') 은 2026-12-07 22:10 → 목록에 "12월 7일".
 * 다른 날 심으면 그날을 기준으로 같은 간격이 된다("어제"는 언제나 어제).
 */
import { monthDayKey } from '@/lib/time'

export interface When {
  /** 며칠 전(오늘 0, 어제 1) */
  daysAgo: number
  /** 'HH:mm' (24시간) */
  time: string
}

export function when(daysAgo: number, time: string): When {
  return { daysAgo, time }
}

/**
 * When → 타임스탬프.
 * 오늘 날짜인데 아직 오지 않은 시각이면(예: 오전에 처음 연 날의 '14:03') 하루 앞으로 옮긴다.
 * 미래의 메시지가 생기지 않게 하려는 것이고, 캡처 시각(19:08)에서는 일어나지 않는다.
 */
export function stamp(now: number, w: When): number {
  const [h, m] = w.time.split(':').map(Number)
  const d = new Date(now)
  d.setDate(d.getDate() - w.daysAgo)
  d.setHours(h, m, 0, 0)
  if (d.getTime() > now) d.setDate(d.getDate() - 1)
  return d.getTime()
}

/** 'MM-DD' — 생일처럼 날짜만 필요한 값 */
export function monthDayOf(now: number, daysAgo = 0): string {
  const d = new Date(now)
  d.setDate(d.getDate() - daysAgo)
  return monthDayKey(d.getTime())
}
