/**
 * 방에 메시지 한 개를 넣고, 목록에 쓰는 방의 요약(마지막 메시지·안 읽은 수)을 같이 고친다.
 * 보내기(actions.ts)와 자동 응답(bot.ts)이 함께 쓰는 바닥 함수다. 두 일을 한 트랜잭션에서 해서 목록과 방이 어긋나지 않게 한다.
 * 보낸 메시지는 사용자가 만든 내용이므로 데이터 종류를 'user' 로 한다(예시 데이터의 판이 바뀌어도 지워지지 않게 — EDITING 1절 "데이터 보호").
 */
import { db } from '@/data/db'
import { refreshRoomLast } from '@/data/roomSummary'
import { markUserData } from '@/data/settings'
import type { Message } from '@/data/types'

/** 'reset': 내가 보냄(그 방을 보고 있으므로 0) · 'increment': 남이 보냄(+1) */
export type UnreadChange = 'reset' | 'increment'

export async function appendMessage(message: Omit<Message, 'id'>, unread: UnreadChange): Promise<number> {
  return db.transaction('rw', [db.rooms, db.messages, db.settings], async () => {
    const room = await db.rooms.get(message.roomId)
    if (!room) throw new Error(`없는 채팅방: ${message.roomId}`)
    const id = await db.messages.add(message)
    // 자동 증가 키라 늘 번호가 돌아온다. 타입이 undefined 를 허용해서 한 번 확인한다.
    if (id === undefined) throw new Error('메시지 번호를 받지 못했습니다')
    await db.rooms.update(room.id, { unreadCount: unread === 'reset' ? 0 : room.unreadCount + 1 })
    // 마지막 메시지는 시각 순으로 다시 계산한다: 시계를 지난 시각으로 맞춰 두고 보내면 방금 보낸 글이 마지막이 아닐 수 있다.
    await refreshRoomLast(room.id)
    await markUserData()
    return id
  })
}
