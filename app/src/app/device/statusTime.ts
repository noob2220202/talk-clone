/*
 * 상태바 시각. 두 가지 중 하나를 보인다(devicePrefs 의 timeMode).
 *  - 'app'    : 앱의 가상 시계(@/lib/clock, 편집 메뉴 "시계") — 대화 시각과 늘 맞는다
 *  - 'custom' : 휴대폰 시각을 따로 정한다(예: 대화는 어제 밤인데 상태바는 오후 4:41). timeRunning 이면 정한 시각부터 실제처럼 흐르고, 아니면 멈춰 있다.
 */

/** 상태바 시각: 12시간제, 오전·오후 없이 "4:41" (갤럭시 기준 스크린샷·아이폰 조각 모두 이 꼴) */
export function statusTime(ts: number): string {
  const d = new Date(ts)
  const h = d.getHours() % 12 || 12
  return `${h}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** "16:41"·"4:41" 같은 24시간제 글자 → 하루 중 분(0~1439). 모양이 틀리면 null */
export function parseHHMM(text: string): number | null {
  const m = /^\s*(\d{1,2})\s*:\s*(\d{2})\s*$/.exec(text)
  if (!m) return null
  const h = Number(m[1])
  const min = Number(m[2])
  if (h > 23 || min > 59) return null
  return h * 60 + min
}

/** 하루 중 분 → "16:41" */
export function formatHHMM(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

export type CustomTime = { timeValue: string; timeRunning: boolean; timeSetAt: number }

/**
 * 직접 정한 휴대폰 시각의 지금 값(ms). 흐르게 해 두었으면 정한 순간(timeSetAt, 실제 시각) 뒤로 지난 만큼 더한다.
 * 날짜는 오늘(실제)로 둔다 — 상태바에는 시·분만 보인다.
 */
export function customNowMs(t: CustomTime, realNow: number): number {
  const minutes = parseHHMM(t.timeValue) ?? 0
  const base = new Date(realNow)
  base.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0)
  return base.getTime() + (t.timeRunning ? Math.max(0, realNow - t.timeSetAt) : 0)
}
