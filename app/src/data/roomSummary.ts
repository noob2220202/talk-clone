/**
 * 방의 요약(채팅 목록 한 줄에 쓰는 마지막 메시지 last·lastMessageAt)을 메시지 기록에서 다시 계산한다.
 * 메시지를 넣거나·고치거나·지울 때 같은 트랜잭션 안에서 부른다(그 트랜잭션에 db.rooms, db.messages 가 있어야 한다).
 *
 * 왜 "다시 계산"하나: 편집 모드에서는 지난 시각의 메시지를 넣거나 시각을 고칠 수 있어서, 방금 넣은 메시지가 마지막이라는 보장이 없다.
 * 마지막 = 보이는 순서(시각, 같으면 번호 순)의 맨 끝. 색인 [roomId+createdAt] 이 같은 시각을 번호(기본 키) 순으로 두므로 .last() 가 그것이다.
 */
import { db } from '@/data/db'
import { toLastMessage } from '@/data/preview'
import type { ChatRoom } from '@/data/types'

export async function refreshRoomLast(roomId: string): Promise<void> {
  const room = await db.rooms.get(roomId)
  if (!room) return
  const lastMessage = await db.messages
    .where('[roomId+createdAt]')
    .between([roomId, -Infinity], [roomId, Infinity])
    .last()
  // 메시지가 하나도 없으면 last·lastMessageAt 를 지운다 → 채팅 목록에서 빠진다(대화 없는 방, useRooms).
  const { last: _last, lastMessageAt: _lastAt, ...rest } = room
  const next: ChatRoom = lastMessage ? { ...rest, last: toLastMessage(lastMessage), lastMessageAt: lastMessage.createdAt } : rest
  await db.rooms.put(next)
}
