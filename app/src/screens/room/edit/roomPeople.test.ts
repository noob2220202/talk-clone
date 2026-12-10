import { describe, expect, it } from 'vitest'
import type { PersonRef } from '@/components/edit/editTypes'
import { meRef, roomPeopleOf } from '@/components/edit/people'
import type { AvatarSpec } from '@/data/avatar'
import { ME_ID, type Friend, type Message } from '@/data/types'
import { nextPerson, personOfMessage, senderFieldsOf } from '@/screens/room/edit/roomPeople'

const BLUE: AvatarSpec = { kind: 'default', tone: 'blue' }
const MINT: AvatarSpec = { kind: 'default', tone: 'mint' }
const friend = (id: string, name: string): Friend => ({ id, name, avatar: MINT }) as Friend
const msg = (senderId: string, extra: Partial<Message> = {}): Message => ({ roomId: 'r', senderId, kind: 'text', text: 't', createdAt: 1, ...extra })

describe('roomPeopleOf', () => {
  it('1:1 상대 → 참여자 → 글쓴이 차례, 나·안내·겹침은 뺀다', () => {
    const room = { friendId: 'f1', title: '방', avatar: BLUE, members: [{ id: 'p1', name: '새 사람', avatar: BLUE }] }
    const messages = [msg(ME_ID), msg('system', { kind: 'system' }), msg('f1'), msg('p2', { senderName: '글쓴이', senderAvatar: BLUE })]
    const people = roomPeopleOf(room, messages, [friend('f1', '바다')])
    expect(people.map((p) => [p.id, p.name, p.kind])).toEqual([
      ['f1', '바다', 'friend'],
      ['p1', '새 사람', 'other'],
      ['p2', '글쓴이', 'other'],
    ])
  })

  it('지운 친구의 1:1 방은 방 제목·그림으로', () => {
    const people = roomPeopleOf({ friendId: 'gone', title: '옛 친구', avatar: BLUE }, [], [])
    expect(people).toEqual([{ id: 'gone', name: '옛 친구', avatar: BLUE, kind: 'other' }])
  })
})

describe('nextPerson', () => {
  const me = meRef({ name: '나', avatar: MINT })
  const a: PersonRef = { id: 'a', name: '가', avatar: BLUE, kind: 'friend' }
  const b: PersonRef = { id: 'b', name: '나무', avatar: BLUE, kind: 'other' }
  it('나 → 사람1 → 사람2 → 나', () => {
    const cycle = [me, a, b]
    expect(nextPerson(cycle, me).id).toBe('a')
    expect(nextPerson(cycle, a).id).toBe('b')
    expect(nextPerson(cycle, b).id).toBe(ME_ID)
  })
  it('목록에 없는 사람(새로 만든 사람)이면 맨 앞으로', () => {
    expect(nextPerson([me, a], { id: 'person-x', name: '새', avatar: BLUE, kind: 'other' }).id).toBe(ME_ID)
  })
})

describe('senderFieldsOf · personOfMessage', () => {
  it('나는 이름·그림을 비우고, 다른 사람은 이름·그림을 함께 쓴다', () => {
    expect(senderFieldsOf(meRef(undefined))).toEqual({ senderId: ME_ID, senderName: undefined, senderAvatar: undefined })
    expect(senderFieldsOf({ id: 'p', name: '새', avatar: BLUE, kind: 'other' })).toEqual({ senderId: 'p', senderName: '새', senderAvatar: BLUE })
  })
  it('메시지에 이름이 없으면 친구 → 방(대비책) 순', () => {
    const fallback = { name: '방 제목', avatar: BLUE }
    const friends = new Map([['f1', friend('f1', '바다')]])
    expect(personOfMessage(msg('f1'), undefined, friends, fallback)).toEqual({ id: 'f1', name: '바다', avatar: MINT, kind: 'friend' })
    expect(personOfMessage(msg('x'), undefined, friends, fallback)).toEqual({ id: 'x', name: '방 제목', avatar: BLUE, kind: 'other' })
    expect(personOfMessage(msg(ME_ID), { name: '나다', avatar: MINT }, friends, fallback).kind).toBe('me')
  })
})
