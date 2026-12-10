/**
 * 메시지 편집(대화 꾸미기). docs/EDITING.md 1절 "대화 꾸미기", 2.4절.
 * 메시지를 넣거나·고치거나·지우면 같은 트랜잭션에서 방의 마지막 메시지(채팅 목록 미리보기·시각)를 다시 계산한다.
 * 방의 안 읽은 수(목록 배지)는 저절로 바꾸지 않는다(방 편집 시트에서 정한다 — updateRoom).
 */
import { db } from '@/data/db'
import { applyPatch, assertRow, editTransaction, ROW_RULES, withoutUndefined } from '@/data/edit/shared'
import { refreshRoomLast } from '@/data/roomSummary'
import { ME_ID, SYSTEM_SENDER_ID, type Message } from '@/data/types'
import { now } from '@/lib/clock'

/** 앱 안내 문구("…님이 들어왔습니다")의 보낸 사람 id */
const SYSTEM_SENDER = SYSTEM_SENDER_ID

/**
 * 보낸 사람의 표시 이름·그림을 채운다: 나·안내 문구는 없애고, 그 밖은 비어 있을 때만 친구 → 방 참여자 순으로 찾아 넣는다.
 * 그래서 addMessage({ roomId, senderId: 친구 id, kind: 'text', text }) 만으로도 말풍선 위 이름·그림이 나온다.
 */
async function withSenderFace(message: Message): Promise<Message> {
  if (message.senderId === ME_ID || message.senderId === SYSTEM_SENDER) {
    const { senderName: _name, senderAvatar: _avatar, ...rest } = message
    return rest
  }
  if (message.senderName !== undefined && message.senderAvatar !== undefined) return message
  const friend = await db.friends.get(message.senderId)
  const member = friend ? undefined : (await db.rooms.get(message.roomId))?.members?.find((m) => m.id === message.senderId)
  const face = friend ?? member
  if (!face) return message
  return { ...message, senderName: message.senderName ?? face.name, senderAvatar: message.senderAvatar ?? face.avatar }
}

/**
 * 메시지를 넣고 번호(id)를 돌려준다. 시각(createdAt)을 주지 않으면 지금(시계).
 * 지난 시각을 주면 그 자리(시각 순)에 끼어든다. 같은 시각이면 나중에 넣은 것이 뒤다.
 */
export async function addMessage(input: Omit<Message, 'id' | 'createdAt'> & { createdAt?: number }): Promise<number> {
  return editTransaction([db.rooms, db.messages, db.friends], async () => {
    const { id: _id, ...fields } = input as Message
    const row = withoutUndefined({ ...fields, createdAt: input.createdAt ?? now() })
    // 모양부터 본다(방·보낸 사람 id 가 비었으면 아래 찾기가 알아보기 힘든 말로 실패하므로).
    assertRow(row, ROW_RULES.message)
    if (!(await db.rooms.get(row.roomId))) throw new Error(`없는 채팅방: ${row.roomId}`)
    const id = await db.messages.add(await withSenderFace(row))
    // 자동 증가 키라 늘 번호가 돌아온다. 타입이 undefined 를 허용해서 한 번 확인한다.
    if (id === undefined) throw new Error('메시지 번호를 받지 못했습니다')
    await refreshRoomLast(input.roomId)
    return id
  })
}

/**
 * 메시지를 고친다(글·보낸 사람·시각·종류·공감·답장·읽음 숫자 …). 값을 undefined 로 주면 그 필드를 비운다.
 * 시각을 바꾸면 보이는 순서가 바뀌고(같은 시각이면 번호 순), 그 방의 마지막 메시지도 다시 계산한다.
 * 보낸 사람(senderId)을 바꾸면서 이름·그림을 주지 않으면 새 사람의 것으로 채운다.
 */
export async function updateMessage(id: number, patch: Partial<Omit<Message, 'id'>>): Promise<void> {
  await editTransaction([db.rooms, db.messages, db.friends], async () => {
    const message = await db.messages.get(id)
    if (!message) throw new Error(`없는 메시지: ${id}`)
    let next = applyPatch(message, patch, ['id'])
    assertRow(next, ROW_RULES.message)
    if (next.roomId !== message.roomId && !(await db.rooms.get(next.roomId))) throw new Error(`없는 채팅방: ${next.roomId}`)
    if (next.senderId !== message.senderId) {
      // 옛 사람의 이름·그림이 남지 않게 지우고(patch 로 준 것은 둔다) 새 사람의 것으로 채운다.
      if (!('senderName' in patch)) delete next.senderName
      if (!('senderAvatar' in patch)) delete next.senderAvatar
      next = await withSenderFace(next)
    }
    await db.messages.put({ ...next, id })
    await refreshRoomLast(message.roomId)
    if (next.roomId !== message.roomId) await refreshRoomLast(next.roomId)
  })
}

/** 메시지를 지운다. 그 방의 마지막 메시지를 다시 계산한다(마지막 하나를 지우면 방이 채팅 목록에서 빠진다) */
export async function deleteMessage(id: number): Promise<void> {
  await editTransaction([db.rooms, db.messages], async () => {
    const message = await db.messages.get(id)
    if (!message) return
    await db.messages.delete(id)
    await refreshRoomLast(message.roomId)
  })
}
