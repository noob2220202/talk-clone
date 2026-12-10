// 방 시트의 값 바꾸기(방 ↔ 시트 값)와 새 방 만들기(같은 친구의 1:1 방 찾기). 시트 화면은 EditSheet.test.ts 가 본다.
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { useEditSheets } from '@/components/edit/editSheets'
import type { PersonRef } from '@/components/edit/editTypes'
import { createOrFindRoom, openRoomSheet, toRoomPatch, toRoomView } from '@/components/edit/sheets/roomSheet'
import { db } from '@/data/db'
import { addFriend, createRoom, updateRoom } from '@/data/edit'
import { seedIfNeeded } from '@/data/seeding'
import type { ChatRoom, Friend } from '@/data/types'
import { setClockState, setClockTo } from '@/lib/clock'

const NOW = Date.parse('2026-12-09T19:08:00+09:00')
const BLUE = { kind: 'default', tone: 'blue' } as const
const MINT = { kind: 'default', tone: 'mint' } as const

beforeEach(async () => {
  setClockTo(NOW, false)
  await seedIfNeeded({ now: NOW, force: true })
})
afterAll(() => {
  setClockState({ mode: 'real' })
})

async function roomOf(id: string): Promise<ChatRoom> {
  const room = await db.rooms.get(id)
  if (!room) throw new Error(`없는 방 ${id}`)
  return room
}

async function friendMap(...ids: string[]): Promise<Map<string, Friend>> {
  const map = new Map<string, Friend>()
  for (const f of await db.friends.bulkGet(ids)) if (f) map.set(f.id, f)
  return map
}

const other = (id: string, name: string): PersonRef => ({ id, name, avatar: MINT, kind: 'other' })

describe('방 → 시트 값 → 방', () => {
  it('참여자 목록이 없는 1:1 은 상대 친구를 참여자로 보이고, 그대로 저장하면 보이는 칸이 같다', async () => {
    const friendId = await addFriend({ name: '가나', avatar: BLUE })
    const id = await createRoom({ kind: 'direct', friendId })
    await updateRoom(id, { members: undefined, unreadCount: 7 })
    const room = await roomOf(id)
    const view = toRoomView(room, await friendMap(friendId))
    expect(view.members).toEqual([{ id: friendId, name: '가나', avatar: BLUE, kind: 'friend' }])
    expect(view).toMatchObject({ title: '가나', kind: 'direct', unreadCount: 7, muted: false, memberCount: 0, bot: { enabled: false } })
    await updateRoom(id, toRoomPatch(view, room))
    expect(await roomOf(id)).toMatchObject({ title: '가나', kind: 'direct', friendId, avatar: BLUE, unreadCount: 7, bot: { enabled: false } })
  })

  it('지워진 친구의 1:1 은 방 이름·그림으로 보이고, 그대로 저장해도 상대(friendId)가 남는다', async () => {
    const friendId = await addFriend({ name: '가나', avatar: BLUE })
    const id = await createRoom({ kind: 'direct', friendId })
    await updateRoom(id, { members: undefined })
    await db.friends.delete(friendId)
    const room = await roomOf(id)
    const view = toRoomView(room, new Map())
    expect(view.members).toEqual([{ id: friendId, name: '가나', avatar: BLUE, kind: 'other' }])
    expect(toRoomPatch(view, room).friendId).toBe(friendId)
  })

  it('이름을 비우면 참여자 이름을 잇고, 참여자도 없으면 실패한다. 적은 이름은 공백까지 그대로', () => {
    const base = { title: '', kind: 'group', members: [other('p1', '가'), other('p2', '나')], avatar: BLUE, memberCount: 3, muted: false, unreadCount: 0, bot: { enabled: false } }
    expect(toRoomPatch(base, {}).title).toBe('가, 나')
    expect(toRoomPatch({ ...base, title: ' 모임 ' }, {}).title).toBe(' 모임 ')
    expect(() => toRoomPatch({ ...base, title: '  ', members: [] }, {})).toThrow('이름을 적거나 참여자를 고르세요')
    expect(() => toRoomPatch({ ...base, kind: 'nope' }, {})).toThrow('종류를 고르세요')
  })

  it('1:1 상대: 지금 상대가 남아 있으면 그대로, 빼면 첫 친구, 친구가 없으면 없앤다. 다른 종류는 건드리지 않는다', () => {
    const friendA: PersonRef = { id: 'fa', name: '가', avatar: BLUE, kind: 'friend' }
    const friendB: PersonRef = { id: 'fb', name: '나', avatar: BLUE, kind: 'friend' }
    const view = { title: '방', kind: 'direct', members: [friendB, friendA], avatar: BLUE, memberCount: 0, muted: false, unreadCount: 0, bot: { enabled: false } }
    expect(toRoomPatch(view, { friendId: 'fa' }).friendId).toBe('fa')
    expect(toRoomPatch({ ...view, members: [friendB] }, { friendId: 'fa' }).friendId).toBe('fb')
    const cleared = toRoomPatch({ ...view, members: [other('p1', '다')] }, { friendId: 'fa' })
    expect('friendId' in cleared && cleared.friendId === undefined).toBe(true)
    expect('friendId' in toRoomPatch({ ...view, kind: 'group' }, { friendId: 'fa' })).toBe(false)
  })

  it('0 인 인원·꺼진 알림 끔은 칸을 지우고, 자동 답장은 문장·간격을 남긴 채 켜고 끈다(없던 설정을 꺼진 채 만들지 않는다)', () => {
    const view = { title: '방', kind: 'group', members: [], avatar: BLUE, memberCount: 0, muted: false, unreadCount: 3, bot: { enabled: true } }
    const patch = toRoomPatch(view, { bot: { enabled: false, delayMs: 500, replies: ['네'] } })
    expect(patch).toMatchObject({ memberCount: undefined, muted: undefined, members: undefined, unreadCount: 3 })
    expect(patch.bot).toEqual({ enabled: true, delayMs: 500, replies: ['네'] })
    expect(toRoomPatch({ ...view, bot: { enabled: false } }, {}).bot).toBeUndefined()
  })

  it('예시 방(general)을 그대로 저장해도 목록에 보이는 칸(이름·그림·종류·인원·알림·안 읽은 수·마지막 메시지)이 같다', async () => {
    const before = await roomOf('general')
    const ids = [...(before.members ?? []).map((m) => m.id), ...(before.friendId ? [before.friendId] : [])]
    await updateRoom('general', toRoomPatch(toRoomView(before, await friendMap(...ids)), before))
    const after = await roomOf('general')
    const shown = (r: ChatRoom) => ({ t: r.title, a: r.avatar, k: r.kind, m: r.memberCount, mu: r.muted ?? false, u: r.unreadCount, l: r.last, at: r.lastMessageAt, f: r.friendId })
    expect(shown(after)).toEqual(shown(before))
  })
})

describe('새 방(createOrFindRoom)', () => {
  it('1:1 친구: 그 친구와의 1:1 방이 있으면 그 방, 없으면 새로 만든다(두 번 만들어도 방은 하나)', async () => {
    const friendId = await addFriend({ name: '가나', avatar: BLUE })
    const person: PersonRef = { id: friendId, name: '가나', avatar: BLUE, kind: 'friend' }
    const first = await createOrFindRoom({ kind: 'direct', members: [person], title: '' })
    expect(first.existed).toBe(false)
    expect(await roomOf(first.id)).toMatchObject({ kind: 'direct', friendId, title: '가나', avatar: BLUE, unreadCount: 0 })
    const again = await createOrFindRoom({ kind: 'direct', members: [person], title: '' })
    expect(again).toEqual({ id: first.id, existed: true })
    expect(await db.rooms.where('friendId').equals(friendId).count()).toBe(1)
  })

  it('1:1 친구 아님: 이름·그림은 그 사람 것, 상대(friendId)는 없다. 상대가 없거나 둘 이상이면 실패', async () => {
    const made = await createOrFindRoom({ kind: 'direct', members: [other('p1', '다라')], title: '' })
    const room = await roomOf(made.id)
    expect(room).toMatchObject({ kind: 'direct', title: '다라', avatar: MINT, members: [{ id: 'p1', name: '다라', avatar: MINT }] })
    expect(room.friendId).toBeUndefined()
    await expect(createOrFindRoom({ kind: 'direct', members: [], title: '' })).rejects.toThrow('1:1 상대를 고르세요')
    await expect(createOrFindRoom({ kind: 'direct', members: [other('p1', '가'), other('p2', '나')], title: '' })).rejects.toThrow('한 사람만')
  })

  it('단체방: 이름·그림·인원을 참여자로 채운다. 이름도 참여자도 없으면 실패', async () => {
    const made = await createOrFindRoom({ kind: 'group', members: [other('p1', '가'), other('p2', '나')], title: '' })
    expect(await roomOf(made.id)).toMatchObject({ kind: 'group', title: '가, 나', memberCount: 3, avatar: { kind: 'group', members: [MINT, MINT] } })
    const channel = await createOrFindRoom({ kind: 'channel', members: [], title: '알림' })
    expect(await roomOf(channel.id)).toMatchObject({ kind: 'channel', title: '알림' })
    await expect(createOrFindRoom({ kind: 'team', members: [], title: ' ' })).rejects.toThrow('이름을 적거나 참여자를 고르세요')
  })
})

describe('방 시트 열기(openRoomSheet)', () => {
  it('방을 읽는 동안 다시 불러도 시트는 한 장만 뜨고, 다 읽은 뒤에는 다시 열 수 있다(연필 빠르게 두 번)', async () => {
    useEditSheets.setState({ entries: [] })
    const sheets = () => useEditSheets.getState().entries.filter((e) => e.kind === 'edit')
    openRoomSheet('general')
    openRoomSheet('general')
    await vi.waitFor(() => expect(sheets()).toHaveLength(1))
    // 두 번째 요청이 늦게 열리지도 않는다
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(sheets()).toHaveLength(1)
    openRoomSheet('general')
    await vi.waitFor(() => expect(sheets()).toHaveLength(2))
    useEditSheets.setState({ entries: [] })
  })
})
