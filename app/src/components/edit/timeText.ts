import type { ClockState } from '@/lib/clock'
import { formatClock, formatDateDivider } from '@/lib/time'

/*
 * 편집 부품이 시각·시계 상태를 글로 보일 때 쓰는 함수(순수 함수).
 */

/** 시각을 "2026년 12월 9일 수요일 오후 7:08" 로 */
export function formatFullTime(ts: number): string {
  return `${formatDateDivider(ts)} ${formatClock(ts)}`
}

/** 어긋남(ms)을 "3시간 2분" 꼴로. 1분보다 작으면 "1분 미만" */
export function formatOffset(ms: number): string {
  const totalMin = Math.floor(Math.abs(ms) / 60_000)
  if (totalMin === 0) return '1분 미만'
  const days = Math.floor(totalMin / 1440)
  const hours = Math.floor((totalMin % 1440) / 60)
  const mins = totalMin % 60
  return [days && `${days}일`, hours && `${hours}시간`, mins && `${mins}분`].filter(Boolean).join(' ')
}

/** 시계 상태를 한 줄로: "실제 시각" · "맞춘 시각에서 흐르는 중 (실제보다 3시간 2분 빠름)" · "멈춤" */
export function describeClock(state: ClockState): string {
  switch (state.mode) {
    case 'real':
      return '실제 시각'
    case 'shift':
      if (Math.abs(state.offsetMs) < 60_000) return '맞춘 시각에서 흐르는 중'
      return `맞춘 시각에서 흐르는 중 (실제보다 ${formatOffset(state.offsetMs)} ${state.offsetMs > 0 ? '빠름' : '느림'})`
    case 'frozen':
      return '멈춤'
  }
}
