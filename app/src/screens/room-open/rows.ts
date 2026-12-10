/*
 * 오픈채팅방 메시지 → 화면의 줄. 순수 함수라 편집으로 내용이 바뀌어도 같은 규칙으로 다시 계산된다.
 * 규칙은 일반 방(screens/room/rows.ts)과 같다 — 같은 앱의 같은 말풍선 목록이고, 오픈채팅방 영상(video1 @123.5)의 묶음이 그 규칙대로다:
 *   - 묶음 = 같은 사람이 같은 날 같은 "분"(시각 표기가 같은 것)에 연달아 보낸 글. 첫 글에만 그림·이름·꼬리, 마지막 글에만 시각.
 *   - 날짜가 바뀌는 곳(첫 글 앞 포함)에 날짜 줄.
 * 오픈채팅방에만 있는 것:
 *   - 운영정책 안내 상자(방의 notice): 첫 날짜 줄 바로 아래(@123.5 날짜 줄 226 → 상자 249 → 다음 글 407).
 *   - "댓글 N" 알약: 그 글 줄 안에 붙어 그린다(OpenRowView). 알약이 붙은 글 다음 묶음은 알약 아래에서 간격을 잰다(t119: 21, 16 — ±2 안에서 일반 간격).
 */
import { formatClock, isSameDay } from '@/lib/time'
import { GAP, LIST_TOP_GAP } from '@/screens/room/metrics'
import type { OpenMessage } from '@/screens/room-open/content'
import { NOTICE } from '@/screens/room-open/metrics'

export type OpenSide = 'me' | 'other'

type Base = { key: string; gapTop: number }

export type OpenMessageRow = Base & { type: 'message'; message: OpenMessage; side: OpenSide; first: boolean; last: boolean }
export type OpenDateRow = Base & { type: 'date'; at: number }
export type OpenNoticeRow = Base & { type: 'notice' }
export type OpenSystemRow = Base & { type: 'system'; message: OpenMessage }
export type OpenRow = OpenMessageRow | OpenDateRow | OpenNoticeRow | OpenSystemRow

/** 보낸 사람이 빈 글자면 나 */
export function sideOf(message: OpenMessage): OpenSide {
  return message.sender === '' ? 'me' : 'other'
}

function sameGroup(a: OpenMessage, b: OpenMessage): boolean {
  return (
    a.kind === 'text' &&
    b.kind === 'text' &&
    a.sender === b.sender &&
    isSameDay(a.at, b.at) &&
    formatClock(a.at) === formatClock(b.at)
  )
}

/** 새 묶음 위 간격(일반 방 2.2): 내 글 다음 상대 묶음 22.5, 그 밖 24. 운영정책 상자 아래는 27(@123.5) */
function gapAfter(prev: OpenRow | undefined, next?: OpenSide): number {
  if (!prev) return LIST_TOP_GAP
  if (prev.type === 'notice') return NOTICE.gapBottom
  if (prev.type !== 'message') return GAP.betweenGroups
  return prev.side === 'me' && next === 'other' ? GAP.meToOther : GAP.betweenGroups
}

/** 시각 순(같은 시각은 원래 순서 — 정렬은 안정 정렬)으로 놓고 줄을 만든다 */
export function buildOpenRows(messages: readonly OpenMessage[], notice: boolean): OpenRow[] {
  const sorted = [...messages].sort((a, b) => a.at - b.at)
  const rows: OpenRow[] = []
  let noticePlaced = false
  sorted.forEach((message, i) => {
    const prev = sorted[i - 1]
    const next = sorted[i + 1]
    if (!prev || !isSameDay(prev.at, message.at)) {
      rows.push({ type: 'date', key: `d-${message.id}-${i}`, at: message.at, gapTop: gapAfter(rows.at(-1)) })
      if (notice && !noticePlaced) {
        rows.push({ type: 'notice', key: 'notice', gapTop: NOTICE.gapTop })
        noticePlaced = true
      }
    }
    const prevRow = rows.at(-1)
    const key = `m-${message.id}-${i}`
    if (message.kind === 'system') {
      rows.push({ type: 'system', key, message, gapTop: gapAfter(prevRow) })
      return
    }
    const side = sideOf(message)
    const first = !prev || prevRow?.type !== 'message' || !sameGroup(prev, message)
    const last = !next || !sameGroup(message, next)
    rows.push({ type: 'message', key, message, side, first, last, gapTop: first ? gapAfter(prevRow, side) : GAP.inGroup })
  })
  // 글이 없는 방은 날짜 줄도 안내 상자도 없다(빈 방의 모습은 기준에 없다 — 지어내지 않는다)
  return rows
}
