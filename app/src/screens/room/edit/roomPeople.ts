import type { PersonRef } from '@/components/edit/editTypes'
import { meRef } from '@/components/edit/people'
import type { AvatarSpec } from '@/data/avatar'
import { ME_ID, type Friend, type Me, type Message } from '@/data/types'

/*
 * 편집 모드 채팅방의 "사람" 계산(순수 함수). docs/EDITING.md 1절 "대화 꾸미기".
 *
 * - 보낼 사람 칩은 누를 때마다 나 → 이 방 사람1 → 사람2 … 로 돈다. "이 방 사람"(roomPeopleOf)과 meRef 는
 *   사람 고르기 시트와 같은 계산을 쓰도록 components/edit/people.ts 에 있다.
 * - 사람(PersonRef) → 메시지 칸: docs/EDITING.md 3절의 약속 그대로(나면 이름·그림을 비운다).
 */

/**
 * 칩을 한 번 누른 뒤의 사람. cycle = [나, …이 방 사람].
 * 지금 사람이 목록에 없으면(길게 눌러 새로 만든 사람이 아직 글을 쓰기 전) 맨 앞(나)으로 돌아간다.
 */
export function nextPerson(cycle: readonly PersonRef[], current: PersonRef): PersonRef {
  if (cycle.length === 0) return current
  const at = cycle.findIndex((p) => p.id === current.id)
  return at < 0 ? cycle[0] : cycle[(at + 1) % cycle.length]
}

/** 메시지의 보낸 사람 칸(senderId·senderName·senderAvatar). 나면 이름·그림을 비운다(undefined = 지움, docs/api/data.md E2) */
export function senderFieldsOf(p: PersonRef): Pick<Message, 'senderId' | 'senderName' | 'senderAvatar'> {
  if (p.id === ME_ID) return { senderId: ME_ID, senderName: undefined, senderAvatar: undefined }
  return { senderId: p.id, senderName: p.name, senderAvatar: p.avatar }
}

/**
 * 메시지의 보낸 사람 → 사람(메시지 시트의 "보낸 사람" 칸 처음 값).
 * 이름·그림이 메시지에 없으면(예시 데이터의 1:1 상대) 화면과 같은 대비책: 친구 → 방 제목·그림(MessageRowView 의 SenderFallback).
 */
export function personOfMessage(
  message: Pick<Message, 'senderId' | 'senderName' | 'senderAvatar'>,
  me: Pick<Me, 'name' | 'avatar'> | undefined,
  friendById: ReadonlyMap<string, Friend>,
  fallback: { name: string; avatar: AvatarSpec },
): PersonRef {
  if (message.senderId === ME_ID) return meRef(me)
  const f = friendById.get(message.senderId)
  return {
    id: message.senderId,
    name: message.senderName ?? f?.name ?? fallback.name,
    avatar: message.senderAvatar ?? f?.avatar ?? fallback.avatar,
    kind: f ? 'friend' : 'other',
  }
}
