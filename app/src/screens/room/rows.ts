/*
 * 메시지 배열 → 화면의 줄 목록. 순수 함수라서 데이터가 바뀌어도(편집·새 글) 같은 규칙으로 다시 계산된다.
 *
 * 묶음 규칙(명세 2.1): 같은 사람이 같은 "분"(시각 표기가 같은 것)에 연달아 보낸 메시지들.
 *   - 묶음의 첫 메시지만: 상대면 프로필·이름, 말풍선이면 꼬리
 *   - 묶음의 마지막 메시지에만 시각
 * 날짜가 바뀌는 곳(첫 메시지 앞 포함)에는 날짜 구분 줄을 넣는다(일반 방 영상에는 없고 같은 앱의 다른 방 맨 위에서 봄 — video1 t121).
 */
import { ME_ID, type Message } from '@/data/types'
import { formatClock, isSameDay } from '@/lib/time'
import { GAP, LIST_TOP_GAP } from '@/screens/room/metrics'

export type Side = 'me' | 'other'

interface RowBase {
  key: string
  /** 이 줄 위의 빈 간격(u) */
  gapTop: number
}

export interface MessageRow extends RowBase {
  type: 'message'
  message: Message
  side: Side
  /** 묶음의 첫 메시지 */
  first: boolean
  /** 묶음의 마지막 메시지 */
  last: boolean
}

export interface DateRow extends RowBase {
  type: 'date'
  at: number
}

export interface SystemRow extends RowBase {
  type: 'system'
  message: Message
}

export type Row = MessageRow | DateRow | SystemRow

export function sideOf(message: Message): Side {
  return message.senderId === ME_ID ? 'me' : 'other'
}

function sameGroup(a: Message, b: Message): boolean {
  return (
    a.kind !== 'system' &&
    b.kind !== 'system' &&
    a.senderId === b.senderId &&
    isSameDay(a.createdAt, b.createdAt) &&
    formatClock(a.createdAt) === formatClock(b.createdAt)
  )
}

function keyOf(message: Message, index: number): string {
  return message.id !== undefined ? `m${message.id}` : `i${index}`
}

/**
 * 묶음 위 간격(2.2). 앞 줄에 공감 줄이 붙어 있으면 공감 줄 아래부터 24.5, 내 메시지 다음에 상대 묶음이 오면 22.5, 그 밖은 24.
 * next 는 새 묶음의 쪽(날짜 구분 줄·안내 문구는 없음).
 */
function gapAfter(prev: Row | undefined, next?: Side): number {
  if (!prev) return LIST_TOP_GAP
  if (prev.type !== 'message') return GAP.betweenGroups
  if (prev.message.reactions?.length) return GAP.afterReactions
  return prev.side === 'me' && next === 'other' ? GAP.meToOther : GAP.betweenGroups
}

export function buildRows(messages: Message[]): Row[] {
  const rows: Row[] = []
  messages.forEach((message, i) => {
    const prevMessage = messages[i - 1]
    const nextMessage = messages[i + 1]
    if (!prevMessage || !isSameDay(prevMessage.createdAt, message.createdAt)) {
      rows.push({ type: 'date', key: `d${keyOf(message, i)}`, at: message.createdAt, gapTop: gapAfter(rows.at(-1)) })
    }
    const prevRow = rows.at(-1)
    if (message.kind === 'system') {
      rows.push({ type: 'system', key: keyOf(message, i), message, gapTop: gapAfter(prevRow) })
      return
    }
    const first = !prevMessage || prevRow?.type !== 'message' || !sameGroup(prevMessage, message)
    const last = !nextMessage || !sameGroup(message, nextMessage)
    const side = sideOf(message)
    rows.push({
      type: 'message',
      key: keyOf(message, i),
      message,
      side,
      first,
      last,
      gapTop: first ? gapAfter(prevRow, side) : GAP.inGroup,
    })
  })
  return rows
}

/** 줄의 날짜(날짜 칩에 쓴다) */
export function rowTime(row: Row): number {
  return row.type === 'date' ? row.at : row.message.createdAt
}
