import { describe, expect, it } from 'vitest'
import { unreadCountOf, unreadCountsOf, type ReadCountRoom } from '@/data/readCount'
import { ME_ID, type Message } from '@/data/types'

let nextId = 1
/** 메시지 하나(시각은 분 단위로 적는다) */
function msg(senderId: string, minute: number, extra: Partial<Message> = {}): Message {
  return { id: nextId++, roomId: 'r', senderId, kind: 'text', text: '…', createdAt: minute * 60_000, ...extra }
}

const DIRECT: ReadCountRoom = { kind: 'direct' }

describe('1:1 방', () => {
  it('내 메시지는 상대가 그 뒤에 말하면 0, 아니면 1', () => {
    const a = msg(ME_ID, 1)
    const b = msg(ME_ID, 2)
    const reply = msg('friend-1', 3)
    const c = msg(ME_ID, 4)
    const list = [a, b, reply, c]
    expect(list.map((m) => unreadCountOf(m, list, DIRECT))).toEqual([0, 0, 0, 1])
  })
  it('상대 메시지는 내가 보고 있으니 0', () => {
    const list = [msg('friend-1', 1)]
    expect(unreadCountOf(list[0], list, DIRECT)).toBe(0)
  })
  it('안내 문구는 읽음 숫자도 없고, 상대가 말한 것으로도 세지 않는다', () => {
    const mine = msg(ME_ID, 1)
    const notice = msg('system', 2, { kind: 'system' })
    const list = [mine, notice]
    expect(unreadCountOf(mine, list, DIRECT)).toBe(1)
    expect(unreadCountOf(notice, list, DIRECT)).toBe(0)
  })
  it('같은 시각이면 번호 순이 곧 순서다', () => {
    const reply = msg('friend-1', 5)
    const mine = msg(ME_ID, 5) // 번호가 더 크다 → 상대 답보다 뒤
    expect(unreadCountOf(mine, [mine, reply], DIRECT)).toBe(1)
  })
  it('직접 정한 숫자(unreadOverride)가 이긴다', () => {
    const mine = msg(ME_ID, 1, { unreadOverride: 0 })
    const theirs = msg('friend-1', 2, { unreadOverride: 3 })
    const list = [mine, theirs]
    expect(unreadCountOf(mine, list, DIRECT)).toBe(0)
    expect(unreadCountOf(theirs, list, DIRECT)).toBe(3)
  })
  it('저장소에서 다시 읽은 사본도 번호로 같은 메시지로 본다', () => {
    const mine = msg(ME_ID, 1)
    expect(unreadCountOf({ ...mine }, [mine, msg('friend-1', 2)], DIRECT)).toBe(0)
  })
})

describe('단톡방', () => {
  const members = [
    { id: 'a', name: '가', avatar: { kind: 'default', tone: 'blue' } as const },
    { id: 'b', name: '나', avatar: { kind: 'default', tone: 'mint' } as const },
    { id: 'c', name: '다', avatar: { kind: 'default', tone: 'purple' } as const },
  ]
  const GROUP: ReadCountRoom = { kind: 'group', members }

  it('그 뒤에 아무 말도 하지 않은 참여자 수(나·보낸 사람 제외)', () => {
    const mine = msg(ME_ID, 1)
    const fromA = msg('a', 2)
    const fromB = msg('b', 3)
    const list = [mine, fromA, fromB]
    const counts = unreadCountsOf(list, GROUP)
    expect(counts.get(mine)).toBe(1) // a·b 는 말했고 c 만 남음
    expect(counts.get(fromA)).toBe(1) // 보낸 a 제외, b 는 뒤에 말함 → c
    expect(counts.get(fromB)).toBe(2) // 보낸 b 제외 → a·c
  })
  it('members 가 없으면 제목 옆 인원(나 포함)으로 센다', () => {
    const room: ReadCountRoom = { kind: 'team', memberCount: 5 }
    const mine = msg(ME_ID, 1)
    const fromA = msg('a', 2)
    const fromA2 = msg('a', 3)
    const list = [mine, fromA, fromA2]
    expect(unreadCountOf(mine, list, room)).toBe(3) // 나 빼고 4명 − 말한 a
    expect(unreadCountOf(fromA, list, room)).toBe(3) // 나·a 빼고 3명(a 가 또 말한 것은 이미 뺐다)
  })
  it('둘 다 없으면 이 방에서 말한 적 있는 사람으로 센다', () => {
    const room: ReadCountRoom = { kind: 'group' }
    const fromA = msg('a', 1)
    const fromB = msg('b', 2)
    const mine = msg(ME_ID, 3)
    const list = [fromA, fromB, mine]
    expect(unreadCountOf(mine, list, room)).toBe(2)
    expect(unreadCountOf(fromA, list, room)).toBe(0) // b 는 뒤에 말했다
  })
})

describe('채널', () => {
  it('늘 0', () => {
    const list = [msg('channel', 1), msg(ME_ID, 2)]
    expect([...unreadCountsOf(list, { kind: 'channel' }).values()]).toEqual([0, 0])
  })
})
