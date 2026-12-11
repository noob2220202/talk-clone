import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { db } from '@/data/db'
import {
  addFriend,
  addMessage,
  addPost,
  addRecentSearch,
  clearAllData,
  createRoom,
  deleteFriend,
  deleteMessage,
  deletePost,
  deleteRecentSearch,
  deleteRoom,
  loadSampleData,
  moveRecentSearch,
  resetContent,
  setContent,
  setRecentSearches,
  updateFriend,
  updateMe,
  updateMessage,
  updatePost,
  updateRoom,
} from '@/data/edit'
import { seedIfNeeded } from '@/data/seeding'
import { readDataset } from '@/data/settings'
import { ME_ID } from '@/data/types'
import { getClockState, setClockState, setClockTo } from '@/lib/clock'

const NOW = Date.parse('2026-12-09T19:08:00+09:00')
const MINUTE = 60_000
const BLUE = { kind: 'default', tone: 'blue' } as const
const MINT = { kind: 'default', tone: 'mint' } as const

async function messagesOf(roomId: string) {
  return db.messages.where('[roomId+createdAt]').between([roomId, -Infinity], [roomId, Infinity]).toArray()
}

/** 채팅 목록 순서(useRooms 와 같은 읽기) */
async function listIds() {
  return (await db.rooms.orderBy('lastMessageAt').reverse().toArray()).map((r) => r.id)
}

beforeEach(async () => {
  setClockTo(NOW, false) // 기본 시각(createdAt 등)을 정해 두려고 멈춘 시계로
  await seedIfNeeded({ now: NOW, force: true })
})
afterAll(() => {
  setClockState({ mode: 'real' })
})

describe('데이터 종류', () => {
  it('예시 데이터는 sample, 쓰기 함수를 부르면 user', async () => {
    expect(await readDataset()).toBe('sample')
    await updateMe({ name: '홍길순' })
    expect(await readDataset()).toBe('user')
  })
  it('loadSampleData 는 sample, clearAllData 는 empty(빈 계정, 시계는 실제 시각)', async () => {
    await addFriend({ name: '테스트', avatar: BLUE })
    await loadSampleData()
    expect(await readDataset()).toBe('sample')
    expect(await db.friends.count()).toBe(1496)
    await setContent('chats.adCards', [])
    await clearAllData()
    expect(await readDataset()).toBe('empty')
    expect(getClockState()).toEqual({ mode: 'real' })
    expect(await db.me.toArray()).toEqual([{ id: ME_ID, name: '나', talkId: '', avatar: MINT, phone: '', email: '' }])
    for (const table of [db.friends, db.rooms, db.messages, db.posts, db.recentSearches, db.content, db.images]) {
      expect(await table.count()).toBe(0)
    }
    expect((await db.settings.get('clock'))?.value).toEqual({ mode: 'real' })
  })
  it('실패한 쓰기는 아무것도 바꾸지 않는다(사용자 데이터 표시도)', async () => {
    await expect(addMessage({ roomId: 'no-such-room', senderId: ME_ID, kind: 'text', text: '안녕' })).rejects.toThrow()
    expect(await readDataset()).toBe('sample')
  })
})

describe('나·친구', () => {
  it('updateMe: 고치고, undefined 는 필드를 비운다', async () => {
    await updateMe({ name: '나나', statusMessage: '바쁨' })
    expect(await db.me.get(ME_ID)).toMatchObject({ name: '나나', statusMessage: '바쁨', talkId: 'gildong' })
    await updateMe({ statusMessage: undefined })
    expect(await db.me.get(ME_ID)).not.toHaveProperty('statusMessage')
  })
  it('updateMe: 설정 화면의 전화번호·이메일(예시 계정은 가짜 값, 빈 글로 비운 것은 칸으로 남는다)', async () => {
    expect(await db.me.get(ME_ID)).toMatchObject({ phone: '+82 10-0000-0000', email: 'gildong.hong@example.com' })
    await updateMe({ phone: '010-0000-0001', email: 'me@example.com' })
    expect(await db.me.get(ME_ID)).toMatchObject({ name: '홍길동', phone: '010-0000-0001', email: 'me@example.com' })
    await updateMe({ phone: '', email: '' })
    expect(await db.me.get(ME_ID)).toMatchObject({ phone: '', email: '' })
  })
  it('addFriend: 새 id, 친구가 된 시각은 지금(시계)', async () => {
    const id = await addFriend({ name: '새친구', avatar: BLUE, statusMessage: '안녕' })
    expect(await db.friends.get(id)).toEqual({ id, name: '새친구', avatar: BLUE, statusMessage: '안녕', addedAt: NOW })
    expect(await db.friends.count()).toBe(1497)
  })
  it('updateFriend: 1:1 방 이름·그림, 그 친구의 말풍선 이름, 참여자 목록이 따라간다', async () => {
    const friendId = await addFriend({ name: '가나', avatar: BLUE })
    const direct = await createRoom({ kind: 'direct', friendId })
    const group = await createRoom({ kind: 'group', title: '모임', members: [{ id: friendId, name: '가나', avatar: BLUE }] })
    await addMessage({ roomId: direct, senderId: friendId, kind: 'text', text: '안녕' })
    await updateFriend(friendId, { name: '다라', avatar: MINT })
    expect(await db.rooms.get(direct)).toMatchObject({ title: '다라', avatar: MINT })
    expect((await messagesOf(direct))[0]).toMatchObject({ senderName: '다라', senderAvatar: MINT })
    expect((await db.rooms.get(group))?.members).toEqual([{ id: friendId, name: '다라', avatar: MINT }])
    expect((await db.rooms.get(group))?.title).toBe('모임') // 단체방 이름은 그대로
  })
  it('updateFriend: 방 이름을 따로 바꿨으면 그대로 둔다', async () => {
    const friendId = await addFriend({ name: '가나', avatar: BLUE })
    const direct = await createRoom({ kind: 'direct', friendId })
    await updateRoom(direct, { title: '우리 가나' })
    await updateFriend(friendId, { name: '다라' })
    expect((await db.rooms.get(direct))?.title).toBe('우리 가나')
  })
  it('deleteFriend: 친구만 지우고 방·메시지는 남긴다', async () => {
    const friendId = await addFriend({ name: '가나', avatar: BLUE })
    const room = await createRoom({ kind: 'direct', friendId })
    await addMessage({ roomId: room, senderId: friendId, kind: 'text', text: '안녕' })
    await deleteFriend(friendId)
    expect(await db.friends.get(friendId)).toBeUndefined()
    expect(await db.rooms.get(room)).toMatchObject({ title: '가나', friendId })
    expect(await messagesOf(room)).toHaveLength(1)
  })
  it('한 번호에는 친구 하나만: 다른 친구와 같은 번호는 더하기·고치기 모두 거절, 자기 번호 그대로는 통과', async () => {
    const owner = await db.friends.where('phone').equals('01000000001').first()
    if (!owner) throw new Error('예시 데이터에 번호 친구가 없다')
    const before = await db.friends.count()
    await expect(addFriend({ name: '새친구', avatar: BLUE, phone: '010-0000-0001' })).rejects.toThrow('같은 번호의 친구가 이미 있습니다')
    expect(await db.friends.count()).toBe(before)
    const other = await addFriend({ name: '새친구', avatar: BLUE, phone: '01000000009' })
    await expect(updateFriend(other, { phone: '01000000001' })).rejects.toThrow('같은 번호의 친구가 이미 있습니다')
    expect((await db.friends.get(other))?.phone).toBe('01000000009')
    await updateFriend(owner.id, { name: '이름만 바꿈', phone: '01000000001' })
    expect((await db.friends.get(owner.id))?.name).toBe('이름만 바꿈')
  })
})

describe('방', () => {
  it('createRoom 1:1: 친구의 이름·그림, 자동 답장 끔, 안 읽은 수 0, 메시지가 없어 목록에는 없음', async () => {
    const friendId = await addFriend({ name: '가나', avatar: BLUE })
    const id = await createRoom({ kind: 'direct', friendId })
    expect(await db.rooms.get(id)).toEqual({
      id,
      kind: 'direct',
      friendId,
      title: '가나',
      avatar: BLUE,
      members: [{ id: friendId, name: '가나', avatar: BLUE }],
      unreadCount: 0,
      bot: { enabled: false },
    })
    expect(await listIds()).not.toContain(id)
  })
  it('createRoom 단체방: 이름은 참여자 이름, 인원은 참여자 + 나, 그림은 2x2', async () => {
    const members = [
      { id: 'p1', name: '가', avatar: BLUE },
      { id: 'p2', name: '나', avatar: MINT },
    ]
    const id = await createRoom({ kind: 'group', members })
    expect(await db.rooms.get(id)).toMatchObject({
      title: '가, 나',
      memberCount: 3,
      avatar: { kind: 'group', members: [BLUE, MINT] },
    })
  })
  it('createRoom: 없는 친구·이미 있는 id 는 실패', async () => {
    await expect(createRoom({ kind: 'direct', friendId: 'nobody' })).rejects.toThrow()
    await expect(createRoom({ kind: 'group', id: 'general' })).rejects.toThrow()
  })
  it('updateRoom: 안 읽은 수 등을 정하고, 마지막 메시지(계산되는 값)는 무시한다', async () => {
    const before = await db.rooms.get('general')
    await updateRoom('general', { unreadCount: 9, muted: true, lastMessageAt: 1, last: undefined })
    const after = await db.rooms.get('general')
    expect(after).toMatchObject({ unreadCount: 9, muted: true })
    expect(after?.last).toEqual(before?.last)
    expect(after?.lastMessageAt).toBe(before?.lastMessageAt)
  })
  it('deleteRoom: 메시지까지 지운다', async () => {
    expect((await messagesOf('general')).length).toBeGreaterThan(0)
    await deleteRoom('general')
    expect(await db.rooms.get('general')).toBeUndefined()
    expect(await messagesOf('general')).toHaveLength(0)
  })
})

describe('메시지(대화 꾸미기)', () => {
  async function newRoom() {
    const friendId = await addFriend({ name: '하나', avatar: BLUE })
    return { friendId, roomId: await createRoom({ kind: 'direct', friendId }) }
  }

  it('나·상대 메시지를 넣으면 방의 마지막 메시지와 목록 순서가 따라온다. 안 읽은 수는 그대로', async () => {
    const { friendId, roomId } = await newRoom()
    await addMessage({ roomId, senderId: ME_ID, kind: 'text', text: '뭐해?' })
    setClockTo(NOW + MINUTE, false)
    const id = await addMessage({ roomId, senderId: friendId, kind: 'text', text: '밥 먹어' })
    const room = await db.rooms.get(roomId)
    expect(room?.last).toEqual({ kind: 'text', text: '밥 먹어', senderId: friendId, createdAt: NOW + MINUTE })
    expect(room?.lastMessageAt).toBe(NOW + MINUTE)
    expect(room?.unreadCount).toBe(0)
    expect((await listIds())[0]).toBe(roomId)
    // 보낸 사람 이름·그림은 친구에게서 채운다
    expect(await db.messages.get(id)).toMatchObject({ senderName: '하나', senderAvatar: BLUE })
  })
  it('지난 시각의 메시지는 그 자리에 끼어들고 마지막 메시지를 바꾸지 않는다', async () => {
    const { roomId } = await newRoom()
    await addMessage({ roomId, senderId: ME_ID, kind: 'text', text: '나중' })
    await addMessage({ roomId, senderId: ME_ID, kind: 'text', text: '먼저', createdAt: NOW - 10 * MINUTE })
    expect((await messagesOf(roomId)).map((m) => m.text)).toEqual(['먼저', '나중'])
    expect((await db.rooms.get(roomId))?.last?.text).toBe('나중')
  })
  it('시각을 바꾸면 순서와 마지막 메시지가 바뀐다(같은 시각이면 번호 순)', async () => {
    const { friendId, roomId } = await newRoom()
    const a = await addMessage({ roomId, senderId: ME_ID, kind: 'text', text: 'A', createdAt: NOW - 3 * MINUTE })
    const b = await addMessage({ roomId, senderId: friendId, kind: 'text', text: 'B', createdAt: NOW - 2 * MINUTE })
    expect((await db.rooms.get(roomId))?.last?.text).toBe('B')
    await updateMessage(a, { createdAt: NOW })
    expect((await messagesOf(roomId)).map((m) => m.text)).toEqual(['B', 'A'])
    expect((await db.rooms.get(roomId))?.last).toMatchObject({ text: 'A', createdAt: NOW })
    await updateMessage(b, { createdAt: NOW })
    // 같은 시각: 번호(a < b) 순 → B 가 뒤, 마지막
    expect((await messagesOf(roomId)).map((m) => m.text)).toEqual(['A', 'B'])
    expect((await db.rooms.get(roomId))?.last?.text).toBe('B')
  })
  it('보낸 사람을 바꾸면 이름·그림도 새 사람 것으로(나로 바꾸면 없앤다)', async () => {
    const { friendId, roomId } = await newRoom()
    const id = await addMessage({ roomId, senderId: friendId, kind: 'text', text: '안녕' })
    await updateMessage(id, { senderId: ME_ID })
    const mine = await db.messages.get(id)
    expect(mine?.senderId).toBe(ME_ID)
    expect(mine).not.toHaveProperty('senderName')
    await updateMessage(id, { senderId: friendId })
    expect(await db.messages.get(id)).toMatchObject({ senderName: '하나', senderAvatar: BLUE })
  })
  it('deleteMessage: 마지막을 지우면 그 앞이 마지막, 다 지우면 목록에서 빠진다', async () => {
    const { roomId } = await newRoom()
    const a = await addMessage({ roomId, senderId: ME_ID, kind: 'text', text: 'A', createdAt: NOW - MINUTE })
    const b = await addMessage({ roomId, senderId: ME_ID, kind: 'text', text: 'B' })
    await deleteMessage(b)
    expect((await db.rooms.get(roomId))?.last?.text).toBe('A')
    await deleteMessage(a)
    const room = await db.rooms.get(roomId)
    expect(room).not.toHaveProperty('last')
    expect(room).not.toHaveProperty('lastMessageAt')
    expect(await listIds()).not.toContain(roomId)
  })
  it('읽음 숫자·사진 참조도 저장된다', async () => {
    const { roomId } = await newRoom()
    const id = await addMessage({
      roomId,
      senderId: ME_ID,
      kind: 'image',
      image: { width: 800, height: 600, src: 'img:photo-1' },
      unreadOverride: 1,
    })
    expect(await db.messages.get(id)).toMatchObject({ image: { src: 'img:photo-1' }, unreadOverride: 1 })
    expect((await db.rooms.get(roomId))?.last).toMatchObject({ kind: 'image' })
  })
})

describe('게시물·최근 검색어', () => {
  it('게시물 더하기·고치기·지우기', async () => {
    const id = await addPost({ authorId: ME_ID, kind: 'post', photos: [], text: '첫 글', likeCount: 0, commentCount: 0 })
    expect(await db.posts.get(id)).toMatchObject({ createdAt: NOW, text: '첫 글' })
    await updatePost(id, { likeCount: 3, text: undefined })
    const post = await db.posts.get(id)
    expect(post?.likeCount).toBe(3)
    expect(post).not.toHaveProperty('text')
    await deletePost(id)
    expect(await db.posts.get(id)).toBeUndefined()
  })
  it('최근 검색어: 더하면 맨 앞, 옮기기, 전체 바꾸기, 지우기', async () => {
    const order = async () => (await db.recentSearches.orderBy('searchedAt').reverse().toArray()).map((r) => r.query)
    expect(await order()).toEqual(['날씨', '주말여행', '맛집 추천', '영화관'])
    // 시계를 과거로 맞춰 둬도 새 검색어는 맨 앞이다.
    setClockTo(NOW - 30 * 86_400_000, false)
    const id = await addRecentSearch({ query: '카페' })
    expect(await order()).toEqual(['카페', '날씨', '주말여행', '맛집 추천', '영화관'])
    await moveRecentSearch(id, 3)
    expect(await order()).toEqual(['날씨', '주말여행', '맛집 추천', '카페', '영화관'])
    await moveRecentSearch(id, 0)
    expect(await order()).toEqual(['카페', '날씨', '주말여행', '맛집 추천', '영화관'])
    await deleteRecentSearch(id)
    expect(await order()).toEqual(['날씨', '주말여행', '맛집 추천', '영화관'])
    const keepId = (await db.recentSearches.toArray()).find((r) => r.query === '영화관')?.id
    await setRecentSearches(['영화관', '산책'])
    expect(await order()).toEqual(['영화관', '산책'])
    expect((await db.recentSearches.toArray()).find((r) => r.query === '영화관')?.id).toBe(keepId)
  })
})

describe('화면 내용', () => {
  it('setContent·resetContent 도 사용자 데이터로 표시한다', async () => {
    await setContent('chrome.tabBadges', { now: 0, moreDot: false })
    expect(await db.content.get('chrome.tabBadges')).toEqual({ key: 'chrome.tabBadges', value: { now: 0, moreDot: false } })
    expect(await readDataset()).toBe('user')
    await resetContent('chrome.tabBadges')
    expect(await db.content.get('chrome.tabBadges')).toBeUndefined()
  })
})
