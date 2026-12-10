import type { PersonRef } from '@/components/edit/editTypes'
import { DEFAULT_AVATAR, type AvatarSpec } from '@/data/avatar'
import { ME_ID, SYSTEM_SENDER_ID, type ChatRoom, type Friend, type Me, type Message } from '@/data/types'

/*
 * 편집 부품이 함께 쓰는 "사람" 계산(순수 함수). 사람 고르기 시트(PersonPicker 의 roomId)·방 시트·채팅방 보낼 사람 칩이 이것을 쓴다.
 * "이 방 사람"의 차례(1:1 상대 → 참여자 → 이 방에 글을 쓴 사람)를 한 곳에서 정해, 칩을 돌릴 때와 길게 눌러 고를 때
 * 사람이 같은 순서로 나오게 한다(예전에는 PersonPicker 와 room 에 두 벌이 있었고 'system' 거르기가 갈라져 있었다 — 품질 점검 4).
 */

/** 그림이 없는 사람의 그림 = data 의 DEFAULT_AVATAR(기본 그림 파랑) */
export const FALLBACK_AVATAR: AvatarSpec = DEFAULT_AVATAR

/** 안내 문구("…님이 들어왔습니다")의 보낸 사람 id = data 의 SYSTEM_SENDER_ID */
export const SYSTEM_SENDER = SYSTEM_SENDER_ID

/** 나 → 사람. 아직 내 정보를 읽지 못했으면 빈 계정의 나와 같은 이름(data/account.ts 의 EMPTY_ME "나") */
export function meRef(me: Pick<Me, 'name' | 'avatar'> | undefined): PersonRef {
  return { id: ME_ID, name: me?.name ?? '나', avatar: me?.avatar ?? FALLBACK_AVATAR, kind: 'me' }
}

/** 친구 → 사람(친구의 지금 이름·그림) */
export function friendRef(f: Friend): PersonRef {
  return { id: f.id, name: f.name, avatar: f.avatar, kind: 'friend' }
}

/** 이 방 사람(나·안내 문구 빼고). 차례: 1:1 상대 → 참여자 → 글을 쓴 사람. 같은 사람은 한 번만. 친구면 친구의 지금 이름·그림 */
export function roomPeopleOf(
  room: Pick<ChatRoom, 'friendId' | 'title' | 'avatar' | 'members'>,
  messages: readonly Message[],
  friends: readonly Friend[],
): PersonRef[] {
  const friendById = new Map(friends.map((f) => [f.id, f]))
  const byId = new Map<string, PersonRef>()
  const add = (id: string, name: string, avatar: AvatarSpec) => {
    if (id === ME_ID || id === SYSTEM_SENDER || byId.has(id)) return
    const f = friendById.get(id)
    byId.set(id, f ? friendRef(f) : { id, name, avatar, kind: 'other' })
  }
  // 1:1 상대가 친구 목록에 없으면(지운 친구) 방 제목·그림으로 보인다
  if (room.friendId) add(room.friendId, room.title, room.avatar)
  for (const m of room.members ?? []) add(m.id, m.name, m.avatar)
  for (const msg of messages) {
    if (msg.kind !== 'system') add(msg.senderId, msg.senderName ?? '', msg.senderAvatar ?? FALLBACK_AVATAR)
  }
  return [...byId.values()]
}
