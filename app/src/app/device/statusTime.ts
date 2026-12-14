/** 상태바 시각: 12시간제, 오전·오후 없이 "4:41" (갤럭시 기준 스크린샷·아이폰 조각 모두 이 꼴) */
export function statusTime(ts: number): string {
  const d = new Date(ts)
  const h = d.getHours() % 12 || 12
  return `${h}:${String(d.getMinutes()).padStart(2, '0')}`
}
