/**
 * 나·친구 편집. docs/EDITING.md 2.4절.
 */
import { EMPTY_ME } from '@/data/account'
import { db } from '@/data/db'
import { applyPatch, assertRow, editTransaction, ROW_RULES, sameValue, withoutUndefined } from '@/data/edit/shared'
import { newId } from '@/data/newId'
import { ME_ID, type Friend, type Me } from '@/data/types'
import { now } from '@/lib/clock'
import { normalizePhone } from '@/lib/phone'

/**
 * 내 프로필(이름·그림·상태 메시지·카톡 아이디·배경, 설정 화면의 전화번호·이메일)을 고친다. 값을 undefined 로 주면 그 필드를 비운다.
 * 전화번호·이메일을 "비운 것"으로 두려면 빈 글('')을 준다(칸이 없으면 설정 화면이 옛 화면 내용 값을 쓴다 — Me.phone).
 */
export async function updateMe(patch: Partial<Omit<Me, 'id'>>): Promise<void> {
  await editTransaction([db.me], async () => {
    const me = (await db.me.get(ME_ID)) ?? EMPTY_ME
    const next = applyPatch(me, patch, ['id'])
    assertRow(next, ROW_RULES.me)
    await db.me.put(next)
  })
}

/**
 * 한 번호에는 친구 하나만. 같은 번호의 다른 친구가 있으면 Error(시트가 이 글을 알림으로 보인다).
 * 까닭: "연락처로 추가"의 찾기(findFriendByPhone)는 그 번호의 첫 친구만 돌려주므로, 둘이면 다른 하나는 찾을 수 없다.
 * 어느 시트(친구 탭·연락처로 추가)에서 저장하든 같은 규칙이 되게 쓰기 함수 안에 둔다.
 */
async function assertPhoneFree(phone: string | undefined, selfId: string): Promise<void> {
  const digits = phone === undefined ? '' : normalizePhone(phone)
  if (digits === '') return
  const same = await db.friends
    .where('phone')
    .equals(digits)
    .filter((f) => f.id !== selfId)
    .first()
  if (same) throw new Error(`같은 번호의 친구가 이미 있습니다(${same.name})`)
}

/** 친구를 더하고 새 id 를 돌려준다. 친구가 된 시각(addedAt)을 주지 않으면 지금(시계). 같은 번호의 친구가 있으면 Error */
export async function addFriend(input: Omit<Friend, 'id' | 'addedAt'> & { addedAt?: number }): Promise<string> {
  return editTransaction([db.friends], async () => {
    const friend = withoutUndefined({ ...input, id: newId('friend'), addedAt: input.addedAt ?? now() })
    assertRow(friend, ROW_RULES.friend)
    await assertPhoneFree(friend.phone, friend.id)
    await db.friends.add(friend)
    return friend.id
  })
}

/**
 * 친구를 고친다. 이름·그림이 바뀌면 그 친구가 나오는 곳도 같은 트랜잭션에서 따라 고친다:
 *  - 그 친구와의 1:1 방의 이름·그림(방에서 따로 바꾸지 않은 경우 = 옛 값과 같은 경우만)
 *  - 그 친구가 보낸 메시지의 표시 이름·그림(말풍선 위 이름·프로필)
 *  - 방 참여자 목록(members)의 그 친구
 * 게시물 머리의 이름·그림은 읽을 때 붙이므로(useFeedPosts) 고칠 것이 없다.
 * 전화번호를 바꿀 때 같은 번호의 다른 친구가 있으면 Error(addFriend 와 같은 규칙). 번호를 그대로 두면 보지 않는다.
 */
export async function updateFriend(id: string, patch: Partial<Omit<Friend, 'id'>>): Promise<void> {
  await editTransaction([db.friends, db.rooms, db.messages], async () => {
    const friend = await db.friends.get(id)
    if (!friend) throw new Error(`없는 친구: ${id}`)
    const next = applyPatch(friend, patch, ['id'])
    assertRow(next, ROW_RULES.friend)
    if (next.phone !== friend.phone) await assertPhoneFree(next.phone, id)
    await db.friends.put(next)
    const nameChanged = next.name !== friend.name
    const avatarChanged = !sameValue(next.avatar, friend.avatar)
    if (!nameChanged && !avatarChanged) return
    await db.rooms
      .where('friendId')
      .equals(id)
      .modify((room) => {
        if (room.kind !== 'direct') return
        if (nameChanged && room.title === friend.name) room.title = next.name
        if (avatarChanged && sameValue(room.avatar, friend.avatar)) room.avatar = next.avatar
      })
    await db.messages
      .filter((m) => m.senderId === id)
      .modify((m) => {
        m.senderName = next.name
        m.senderAvatar = next.avatar
      })
    await db.rooms
      .filter((room) => room.members?.some((m) => m.id === id) ?? false)
      .modify((room) => {
        room.members = room.members?.map((m) => (m.id === id ? { ...m, name: next.name, avatar: next.avatar } : m))
      })
  })
}

/**
 * 친구를 지운다. 그 친구와의 방·메시지는 남긴다(카톡도 친구를 지워도 대화는 남는다). 방 이름·말풍선 이름은 저장된 그대로 보인다.
 * 그 친구가 쓴 게시물은 지우지 않지만 소식에서는 빠진다(useFeedPosts 는 쓴 사람이 없는 글을 그리지 않는다).
 */
export async function deleteFriend(id: string): Promise<void> {
  await editTransaction([db.friends], async () => {
    await db.friends.delete(id)
  })
}
