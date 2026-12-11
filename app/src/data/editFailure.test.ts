/**
 * 실패하면 아무것도 바뀌지 않는다: 쓰기 하나 = 트랜잭션 하나(docs/api/data.md E2).
 * 저장소 일을 하나 한 뒤의 다음 일을 일부러 실패시켜(vi.spyOn) 앞의 일까지 되돌려지는지 본다.
 * 그리고 꼭 있어야 하는 칸(시각·이름 등)을 비우거나 NaN 을 넣는 쓰기는 거절되는지 본다(화면에서 사라지는 줄이 생기지 않게).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { applyStartRules } from '@/data/bootstrap'
import { db } from '@/data/db'
import {
  addFriend,
  addMessage,
  addPost,
  clearAllData,
  deleteRoom,
  exportBackup,
  importBackup,
  loadSampleData,
  setRecentSearches,
  updateFriend,
  updateMe,
  updateMessage,
  updatePost,
  updateRecentSearch,
  updateRoom,
} from '@/data/edit'
import { seedIfNeeded } from '@/data/seeding'
import { readDataset } from '@/data/settings'
import { ME_ID } from '@/data/types'
import { getClockState, setClockState, setClockTo } from '@/lib/clock'

const NOW = Date.parse('2026-12-09T19:08:00+09:00')
const FAIL = new Error('일부러 낸 중간 실패')
const BLUE = { kind: 'default', tone: 'blue' } as const

/** 저장소 전체(비교용). 이 파일은 사진을 쓰지 않는다 */
async function snapshot(): Promise<Record<string, unknown[]>> {
  const out: Record<string, unknown[]> = {}
  for (const table of db.tables) out[table.name] = await table.toArray()
  return out
}

/** 방의 메시지(보이는 순서 = 색인 [roomId+createdAt]. 이 색인에서 빠진 메시지는 화면에 없다) */
function visibleMessages(roomId: string) {
  return db.messages.where('[roomId+createdAt]').between([roomId, -Infinity], [roomId, Infinity]).toArray()
}

beforeEach(async () => {
  setClockTo(NOW, false)
  await seedIfNeeded({ now: NOW, force: true })
})
afterEach(() => {
  vi.restoreAllMocks()
  setClockState({ mode: 'real' })
})

describe('중간에 실패하면 앞에 한 일까지 되돌린다', () => {
  it('addMessage: 메시지를 넣은 뒤 방 요약 쓰기가 실패 → 메시지도 없다', async () => {
    const before = await snapshot()
    vi.spyOn(db.rooms, 'put').mockRejectedValueOnce(FAIL)
    await expect(addMessage({ roomId: 'general', senderId: ME_ID, kind: 'text', text: '사라질 글' })).rejects.toBe(FAIL)
    expect(await snapshot()).toEqual(before)
  })
  it('updateFriend: 친구를 고친 뒤 1:1 방 따라 고치기가 실패 → 친구 이름도 그대로', async () => {
    const friendId = await addFriend({ name: '가나', avatar: BLUE })
    const roomId = (await db.rooms.toCollection().first())?.id ?? ''
    await updateRoom(roomId, { friendId, kind: 'direct', title: '가나' })
    const before = await snapshot()
    // 따라 고치기는 모두 Collection.modify 다(방 → 말풍선 → 참여자). 첫 번째(방)를 실패시킨다.
    vi.spyOn(db.Collection.prototype, 'modify').mockRejectedValueOnce(FAIL)
    await expect(updateFriend(friendId, { name: '다라' })).rejects.toBe(FAIL)
    expect(await snapshot()).toEqual(before)
  })
  it('deleteRoom: 메시지를 지운 뒤 방 지우기가 실패 → 메시지가 남는다', async () => {
    const before = await snapshot()
    vi.spyOn(db.rooms, 'delete').mockRejectedValueOnce(FAIL)
    await expect(deleteRoom('general')).rejects.toBe(FAIL)
    expect(await snapshot()).toEqual(before)
  })
  it('setRecentSearches: 모두 지운 뒤 넣기가 실패 → 원래 검색어가 남는다', async () => {
    const before = await snapshot()
    vi.spyOn(db.recentSearches, 'bulkAdd').mockRejectedValueOnce(FAIL)
    await expect(setRecentSearches(['새 검색어'])).rejects.toBe(FAIL)
    expect(await snapshot()).toEqual(before)
  })
  it('clearAllData: 모두 지운 뒤 빈 계정 쓰기가 실패 → 데이터·시계 그대로', async () => {
    await addFriend({ name: '지킬 친구', avatar: BLUE })
    const before = await snapshot()
    const clock = getClockState()
    vi.spyOn(db.me, 'add').mockRejectedValueOnce(FAIL)
    await expect(clearAllData()).rejects.toBe(FAIL)
    expect(await snapshot()).toEqual(before)
    expect(getClockState()).toEqual(clock)
  })
  it('loadSampleData: 사용자 데이터를 지운 뒤 예시 넣기가 실패 → 사용자 데이터 그대로', async () => {
    await addFriend({ name: '지킬 친구', avatar: BLUE })
    const before = await snapshot()
    vi.spyOn(db.rooms, 'bulkAdd').mockRejectedValueOnce(FAIL)
    await expect(loadSampleData()).rejects.toBe(FAIL)
    expect(await snapshot()).toEqual(before)
    expect(await readDataset()).toBe('user')
  })
  it('importBackup: 지운 뒤 넣는 도중 실패 → 저장소·시계 그대로', async () => {
    const file = await exportBackup()
    await addFriend({ name: '백업 뒤에 만든 친구', avatar: BLUE })
    setClockTo(NOW + 86_400_000, false)
    const before = await snapshot()
    vi.spyOn(db.table('messages'), 'bulkAdd').mockRejectedValueOnce(FAIL)
    await expect(importBackup(file)).rejects.toBe(FAIL)
    expect(await snapshot()).toEqual(before)
    expect(getClockState()).toEqual({ mode: 'frozen', at: NOW + 86_400_000 })
  })
  it('처음 열 때(개발 서버 ?reseed): 지운 뒤 예시 넣기가 실패 → 사용자 데이터 그대로', async () => {
    await addFriend({ name: '지킬 친구', avatar: BLUE })
    const before = await snapshot()
    vi.spyOn(db.posts, 'bulkAdd').mockRejectedValueOnce(FAIL)
    await expect(applyStartRules({ dev: true, reseed: true, state: 'screenshot' })).rejects.toBe(FAIL)
    expect(await snapshot()).toEqual(before)
  })
})

describe('꼭 있어야 하는 칸은 비우거나 망가뜨릴 수 없다(거절하고 아무것도 바꾸지 않는다)', () => {
  it('메시지 시각을 비우거나 NaN → 거절. 메시지는 그대로 보인다', async () => {
    const [first] = await visibleMessages('general')
    const id = first.id ?? -1
    const before = await snapshot()
    await expect(updateMessage(id, { createdAt: undefined })).rejects.toThrow('createdAt')
    await expect(updateMessage(id, { createdAt: Number.NaN })).rejects.toThrow('createdAt')
    await expect(updateMessage(id, { senderId: undefined })).rejects.toThrow('senderId')
    await expect(addMessage({ roomId: 'general', senderId: ME_ID, kind: 'text', text: '?', createdAt: Number.NaN })).rejects.toThrow()
    expect(await snapshot()).toEqual(before)
    expect((await visibleMessages('general'))[0]).toEqual(first)
    expect(await readDataset()).toBe('sample')
  })
  it('방의 안 읽은 수·이름, 친구·나의 이름, 게시물·최근 검색어의 시각 → 거절', async () => {
    const before = await snapshot()
    await expect(updateRoom('general', { unreadCount: undefined })).rejects.toThrow('unreadCount')
    await expect(updateRoom('general', { unreadCount: Number.NaN })).rejects.toThrow('unreadCount')
    await expect(updateRoom('general', { title: undefined })).rejects.toThrow('title')
    const friendId = (await db.friends.toCollection().first())?.id ?? ''
    await expect(updateFriend(friendId, { name: undefined })).rejects.toThrow('name')
    await expect(updateMe({ name: undefined })).rejects.toThrow('name')
    // 전화번호·이메일은 선택 칸이지만 있으면 글이어야 한다(설정 화면이 그대로 글자로 그린다)
    await expect(updateMe({ phone: 3 as unknown as string })).rejects.toThrow('phone')
    await expect(updateMe({ email: null as unknown as string })).rejects.toThrow('email')
    const post = await db.posts.toCollection().first()
    await expect(updatePost(post?.id ?? '', { createdAt: undefined })).rejects.toThrow('createdAt')
    await expect(addPost({ authorId: ME_ID, kind: 'post', photos: [], likeCount: Number.NaN, commentCount: 0 })).rejects.toThrow('likeCount')
    const search = await db.recentSearches.toCollection().first()
    await expect(updateRecentSearch(search?.id ?? '', { searchedAt: undefined })).rejects.toThrow('searchedAt')
    expect(await snapshot()).toEqual(before)
  })
  it('선택 칸은 지금처럼 비울 수 있다', async () => {
    await updateMe({ statusMessage: '바쁨' })
    await updateMe({ statusMessage: undefined })
    expect(await db.me.get(ME_ID)).not.toHaveProperty('statusMessage')
    await updateRoom('general', { muted: undefined, memberCount: undefined })
    expect(await db.rooms.get('general')).not.toHaveProperty('muted')
  })
})
