import { beforeEach, describe, expect, it } from 'vitest'
import { findFriendByPhone, markRoomRead, openDirectRoom, sendMessage } from '@/data/actions'
import { setRoomBot } from '@/data/bot'
import { db } from '@/data/db'
import { searchAll } from '@/data/search'
import { EMPTY_ROOM_FRIEND_PHONE, PURPLE_FRIEND_PHONE } from '@/data/seed/friend-add'
import { FRIEND_ID } from '@/data/seed/ids'
import { seedIfNeeded } from '@/data/seeding'
import { ME_ID } from '@/data/types'

const NOW = Date.parse('2026-12-09T19:08:00+09:00')

async function unreadTotal() {
  const rooms = await db.rooms.toArray()
  return rooms.reduce((s, r) => s + r.unreadCount, 0)
}

async function messagesOf(roomId: string) {
  return db.messages.where('[roomId+createdAt]').between([roomId, -Infinity], [roomId, Infinity]).toArray()
}

async function waitFor(check: () => Promise<boolean>, timeoutMs = 2000) {
  const start = Date.now()
  while (!(await check())) {
    if (Date.now() - start > timeoutMs) throw new Error('시간 안에 조건이 맞지 않았다')
    await new Promise((r) => setTimeout(r, 10))
  }
}

beforeEach(async () => {
  await seedIfNeeded({ now: NOW, force: true })
})

describe('심기', () => {
  it('같은 판이면 다시 심지 않고, force 면 다시 심는다', async () => {
    expect(await seedIfNeeded({ now: NOW })).toBe(false)
    expect(await seedIfNeeded({ now: NOW, state: 'video' })).toBe(true)
    expect(await unreadTotal()).toBe(128)
    expect(await seedIfNeeded({ now: NOW, force: true })).toBe(true)
    expect(await unreadTotal()).toBe(124)
  })
  it('저장소의 수량', async () => {
    expect(await db.friends.count()).toBe(1496)
    expect(await db.me.get(ME_ID)).toMatchObject({ name: '홍길동' })
    // 소식 5개(seed/feed.ts) + 친구 프로필 길 13개(seed/profile.ts)
    expect(await db.posts.count()).toBe(18)
    expect(await db.recentSearches.count()).toBe(4)
  })
  it('걸린 시간(참고: 가짜 IndexedDB 라 브라우저보다 느리다)', async () => {
    const start = performance.now()
    await seedIfNeeded({ now: NOW, force: true })
    const ms = performance.now() - start
    expect(ms).toBeLessThan(5000)
  })
})

describe('sendMessage', () => {
  it('방의 마지막 메시지와 안 읽은 수를 바꾼다', async () => {
    const before = await db.rooms.get('direct-a')
    expect(before?.unreadCount).toBe(2)
    const id = await sendMessage('direct-a', '지금 갈게')
    const room = await db.rooms.get('direct-a')
    expect(room?.unreadCount).toBe(0)
    expect(room?.last).toMatchObject({ kind: 'text', text: '지금 갈게', senderId: ME_ID })
    expect(room?.lastMessageAt).toBeGreaterThanOrEqual(before?.lastMessageAt ?? 0)
    const list = await messagesOf('direct-a')
    expect(list.at(-1)).toMatchObject({ id, text: '지금 갈게', senderId: ME_ID })
    expect(await unreadTotal()).toBe(122)
  })
  it('답장 인용을 같이 저장한다', async () => {
    await sendMessage('general', '네', { replyTo: { senderName: '하늘', text: '겨울에는 물을 한 번 덜 주세요.' } })
    expect((await messagesOf('general')).at(-1)?.replyTo?.senderName).toBe('하늘')
  })
  it('없는 방이면 실패한다', async () => {
    await expect(sendMessage('no-such-room', '안녕')).rejects.toThrow()
  })
})

describe('그 밖의 쓰기', () => {
  it('markRoomRead', async () => {
    await markRoomRead('gift')
    expect((await db.rooms.get('gift'))?.unreadCount).toBe(0)
    expect(await unreadTotal()).toBe(118)
  })
  it('openDirectRoom: 있는 방은 그 id, 없으면 빈 방을 만든다', async () => {
    expect(await openDirectRoom(FRIEND_ID.empty)).toBe('empty')
    const id = await openDirectRoom('friend-0001')
    expect(await db.rooms.get(id)).toMatchObject({ kind: 'direct', friendId: 'friend-0001', unreadCount: 0 })
    expect((await db.rooms.get(id))?.lastMessageAt).toBeUndefined()
    expect(await openDirectRoom('friend-0001')).toBe(id)
  })
  it('findFriendByPhone: 하이픈을 무시하고 찾는다', async () => {
    const digits = EMPTY_ROOM_FRIEND_PHONE
    const dashed = `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`
    expect((await findFriendByPhone(dashed))?.id).toBe(FRIEND_ID.empty)
    expect(await findFriendByPhone('010-9999-9999')).toBeUndefined()
    expect(await findFriendByPhone('')).toBeUndefined()
  })
  it('연락처로 추가의 번호: 01000000001 보라 · 01000000002 파랑(빈 방의 상대) · 그 밖은 없음', async () => {
    expect(await findFriendByPhone(PURPLE_FRIEND_PHONE)).toMatchObject({
      id: FRIEND_ID.phonePurple,
      name: '차은비',
      avatar: { kind: 'default', tone: 'purple' },
    })
    const partner = await findFriendByPhone('01000000002')
    expect(partner).toMatchObject({ id: FRIEND_ID.empty, name: '한유진', avatar: { kind: 'default', tone: 'blue' } })
    expect(await openDirectRoom(partner?.id ?? '')).toBe('empty')
    expect((await db.rooms.get('empty'))?.title).toBe('한유진')
    expect(await findFriendByPhone('01012345678')).toBeUndefined()
    expect(await findFriendByPhone('01000000009')).toBeUndefined()
  })
})

describe('자동 응답', () => {
  it('기본은 꺼져 있다', async () => {
    const rooms = await db.rooms.toArray()
    expect(rooms.some((r) => r.bot?.enabled)).toBe(false)
  })
  it('켜 둔 방에서는 잠시 뒤 상대가 답하고 안 읽은 수가 1 늘어난다', async () => {
    await setRoomBot('direct-a', { enabled: true, delayMs: 20, replies: ['좋아!'] })
    await sendMessage('direct-a', '저녁 먹자')
    await waitFor(async () => (await db.rooms.get('direct-a'))?.last?.text === '좋아!')
    const room = await db.rooms.get('direct-a')
    expect(room?.unreadCount).toBe(1)
    expect((await messagesOf('direct-a')).at(-1)).toMatchObject({ senderId: FRIEND_ID.directA, senderName: '윤재민' })
  })
  it('꺼진 방에서는 답하지 않는다', async () => {
    const before = (await messagesOf('direct-b')).length
    await sendMessage('direct-b', '안녕')
    await new Promise((r) => setTimeout(r, 50))
    expect(await messagesOf('direct-b')).toHaveLength(before + 1)
  })
})

describe('검색', () => {
  it('방 제목·친구 이름·메시지 본문', async () => {
    // 방 제목 = 1:1 상대 친구 이름(seed/chats.ts teacher-a 의 상대 '민서 엄마')
    const r = await searchAll('엄마')
    expect(r.rooms.map((x) => x.id)).toEqual(['teacher-a'])
    expect(r.friends.map((f) => f.id)).toEqual(expect.arrayContaining([FRIEND_ID.teacherA]))
    expect((await searchAll('분갈이')).messages.length).toBeGreaterThan(0)
    expect(await searchAll(' ')).toEqual({ rooms: [], friends: [], messages: [], messageRooms: {} })
  })
  it('"남": 채팅방 1 · 친구 22(첫 넷) · 메시지 4 와 그 방', async () => {
    const r = await searchAll('남')
    expect(r.rooms.map((x) => x.id)).toEqual(['hanamoney'])
    expect(r.friends).toHaveLength(22)
    expect(r.friends.slice(0, 4).map((f) => f.name)).toEqual(['가을남쪽바다사진관', '박남희', '이남규', '정남문앞꽃집'])
    expect(r.messages.map((m) => m.roomId)).toEqual(['general', 'burgerking', 'general', 'hanamoney'])
    // 0번 줄은 일반 방 상대(파랑 기본 그림)의 글 — 결과 줄 그림이 기준과 같게(seed/search.ts)
    expect(r.messages[0].senderId).toBe(FRIEND_ID.general)
    expect(Object.keys(r.messageRooms).sort()).toEqual(['burgerking', 'general', 'hanamoney'])
    expect(r.messageRooms.general.title).toBe('하늘')
  })
  it('검색용 메시지가 채팅 목록 미리보기를 바꾸지 않는다', async () => {
    expect((await db.rooms.get('general'))?.last?.kind).toBe('emoticon')
    expect((await db.rooms.get('burgerking'))?.last?.text).toBe('(광고)연말 모임 다음날엔 해장와퍼!')
  })
})
