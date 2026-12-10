/**
 * 채팅방 편집. docs/EDITING.md 2.4절.
 */
import { DEFAULT_AVATAR, type AvatarSpec } from '@/data/avatar'
import { db } from '@/data/db'
import { applyPatch, assertRow, editTransaction, ROW_RULES, withoutUndefined } from '@/data/edit/shared'
import { newId } from '@/data/newId'
import type { ChatRoom, Friend, RoomKind, RoomMember } from '@/data/types'

/** 그림을 정하지 않고 만든 방(참여자가 없는 채널 등)의 그림 */
const DEFAULT_ROOM_AVATAR = DEFAULT_AVATAR
/** 단체방 그림(2x2)에 넣는 사람 수의 최대(공용 Avatar 의 group 은 최대 4명) */
const GROUP_AVATAR_MAX = 4
/** 방에 직접 적지 않고 메시지에서 계산하는 값(data/roomSummary.ts). 고치기 patch 에 있어도 무시한다 */
const DERIVED_ROOM_KEYS = ['id', 'last', 'lastMessageAt'] as const

function memberOf(friend: Friend): RoomMember {
  return { id: friend.id, name: friend.name, avatar: friend.avatar }
}

/** 참여자로 정한 단체방 그림: 2명 이상이면 2x2 묶음, 1명이면 그 사람 그림 */
function avatarOfMembers(members: RoomMember[]): AvatarSpec | undefined {
  if (members.length === 0) return undefined
  if (members.length === 1) return members[0].avatar
  return { kind: 'group', members: members.slice(0, GROUP_AVATAR_MAX).map((m) => m.avatar) }
}

/**
 * 방을 만들고 id 를 돌려준다. 정하지 않은 값은 이렇게 채운다:
 *  - 1:1(kind 'direct') + friendId: 이름·그림·참여자 = 그 친구
 *  - 이름: 참여자 이름을 ", " 로 이은 것(참여자도 없으면 빈 이름)
 *  - 그림: 참여자 그림(2명 이상이면 2x2 묶음), 없으면 기본 그림
 *  - 인원(memberCount, 제목 옆 숫자): 단체방·팀채팅은 참여자 수 + 나
 *  - 안 읽은 수 0, 자동 답장 꺼짐(사용자가 상대 글을 직접 쓰므로 — EDITING 1절)
 * 메시지가 없는 방은 채팅 목록에 나오지 않는다(첫 메시지를 넣으면 나온다). id 를 주면 그 id 로 만든다(이미 있으면 실패).
 */
export async function createRoom(input: Partial<ChatRoom> & { kind: RoomKind }): Promise<string> {
  return editTransaction([db.rooms, db.friends], async () => {
    const friend = input.kind === 'direct' && input.friendId ? await db.friends.get(input.friendId) : undefined
    if (input.kind === 'direct' && input.friendId && !friend) throw new Error(`없는 친구: ${input.friendId}`)
    if (input.id && (await db.rooms.get(input.id))) throw new Error(`이미 있는 방 id: ${input.id}`)
    const members = input.members ?? (friend ? [memberOf(friend)] : undefined)
    const isGroup = input.kind === 'group' || input.kind === 'team'
    const { last: _last, lastMessageAt: _lastAt, ...rest } = input
    const room: ChatRoom = withoutUndefined({
      ...rest,
      id: input.id ?? newId('room'),
      title: input.title ?? friend?.name ?? members?.map((m) => m.name).join(', ') ?? '',
      avatar: input.avatar ?? friend?.avatar ?? avatarOfMembers(members ?? []) ?? DEFAULT_ROOM_AVATAR,
      members,
      memberCount: input.memberCount ?? (isGroup && members ? members.length + 1 : undefined),
      unreadCount: input.unreadCount ?? 0,
      bot: input.bot ?? { enabled: false },
    })
    assertRow(room, ROW_RULES.room)
    await db.rooms.add(room)
    return room.id
  })
}

/**
 * 방을 고친다(이름·그림·종류·참여자·인원·알림 끔·안 읽은 수·자동 답장 …).
 * 마지막 메시지(last·lastMessageAt)는 메시지에서 계산하는 값이라 patch 에 있어도 무시한다.
 * 안 읽은 수(목록 배지)는 메시지를 더해도 저절로 바뀌지 않는다 — 여기서 정한다(방에 들어가면 지금처럼 0 이 된다).
 */
export async function updateRoom(id: string, patch: Partial<Omit<ChatRoom, 'id'>>): Promise<void> {
  await editTransaction([db.rooms], async () => {
    const room = await db.rooms.get(id)
    if (!room) throw new Error(`없는 채팅방: ${id}`)
    const next = applyPatch(room, patch, DERIVED_ROOM_KEYS)
    assertRow(next, ROW_RULES.room)
    await db.rooms.put(next)
  })
}

/** 방을 지운다. 그 방의 메시지도 모두 지운다 */
export async function deleteRoom(id: string): Promise<void> {
  await editTransaction([db.rooms, db.messages], async () => {
    await db.messages.where('roomId').equals(id).delete()
    await db.rooms.delete(id)
  })
}
