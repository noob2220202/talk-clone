import { afterAll, describe, expect, it, vi } from 'vitest'
import { useEditSheets } from '@/components/edit/editSheets'
import type { PersonRef } from '@/components/edit/editTypes'
import type { AvatarSpec } from '@/data/avatar'
import { db } from '@/data/db'
import { seedIfNeeded } from '@/data/seeding'
import { ME_ID, type Message } from '@/data/types'
import { setClockState, setClockTo } from '@/lib/clock'
import { EMOTICON_OPTIONS, openMessageSheet, toMessagePatch, toMessageView } from '@/screens/room/edit/messageSheet'

const BLUE: AvatarSpec = { kind: 'default', tone: 'blue' }
const partner: PersonRef = {
  id: 'f1',
  name: '바다',
  avatar: BLUE,
  kind: 'friend',
}
const me: PersonRef = { id: ME_ID, name: '나', avatar: BLUE, kind: 'me' }
const base: Message = {
  id: 7,
  roomId: 'r',
  senderId: 'f1',
  kind: 'text',
  text: '안녕',
  createdAt: 1000,
}

describe('메시지 시트 값 바꾸기', () => {
  it('그대로 저장하면 같은 칸만 쓴다(보낸 사람 칸은 건드리지 않는다)', () => {
    const patch = toMessagePatch(toMessageView(base, partner), base)
    expect(patch).toEqual({
      kind: 'text',
      createdAt: 1000,
      text: '안녕',
      emoticon: undefined,
      image: undefined,
      reactions: undefined,
      replyTo: undefined,
      unreadOverride: undefined,
    })
    expect('senderId' in patch).toBe(false)
  })

  it('보낸 사람을 나로 바꾸면 이름·그림을 지운다', () => {
    const patch = toMessagePatch({ ...toMessageView(base, partner), sender: me }, base)
    expect(patch).toMatchObject({
      senderId: ME_ID,
      senderName: undefined,
      senderAvatar: undefined,
    })
    expect('senderName' in patch).toBe(true)
  })

  it('종류에 맞지 않는 칸은 지우고, 답장·공감·읽음 숫자를 옮긴다', () => {
    const v = {
      ...toMessageView(base, partner),
      kind: 'emoticon',
      emoticon: EMOTICON_OPTIONS[0].value,
      reactions: [{ kind: 'heart', count: 2 }],
      replyName: ' 바다 ',
      replyText: '원래 글',
      readAuto: false,
      unread: 1,
    }
    expect(toMessagePatch(v, base)).toMatchObject({
      kind: 'emoticon',
      text: undefined,
      emoticon: EMOTICON_OPTIONS[0].value,
      reactions: [{ kind: 'heart', count: 2 }],
      replyTo: { senderName: '바다', text: '원래 글' },
      unreadOverride: 1,
    })
  })

  it('사진: 새로 고르면 그 크기, 지우면 크기만 남긴다', () => {
    const photo: Message = {
      ...base,
      kind: 'image',
      text: undefined,
      image: { width: 4, height: 3, src: 'img:old' },
    }
    const view = toMessageView(photo, partner)
    expect(
      toMessagePatch({ ...view, photo: 'img:new' }, photo, {
        width: 10,
        height: 20,
      }).image,
    ).toEqual({ width: 10, height: 20, src: 'img:new' })
    expect(toMessagePatch(view, photo).image).toEqual({
      width: 4,
      height: 3,
      src: 'img:old',
    })
    expect(toMessagePatch({ ...view, photo: undefined }, photo).image).toEqual({
      width: 4,
      height: 3,
    })
  })

  it('빈 글은 저장하지 않는다', () => {
    expect(() => toMessagePatch({ ...toMessageView(base, partner), text: '  ' }, base)).toThrow('글을 적으세요')
  })

  it('답장: 원래 글만 있고 글쓴이가 비면 저장하지 않는다(둘 다 비우면 답장이 아님)', () => {
    const view = toMessageView(base, partner)
    expect(() => toMessagePatch({ ...view, replyName: ' ', replyText: '원래 글' }, base)).toThrow('답장의 원래 글쓴이를 적으세요')
    expect(toMessagePatch({ ...view, replyName: '', replyText: '' }, base).replyTo).toBeUndefined()
  })
})

describe('메시지 시트 열기(openMessageSheet)', () => {
  afterAll(() => {
    setClockState({ mode: 'real' })
  })

  it('읽는 동안 다시 눌러도 시트는 한 장만 뜨고, 다 읽은 뒤에는 다시 열 수 있다(말풍선 빠르게 두 번)', async () => {
    const NOW = Date.parse('2026-12-09T19:08:00+09:00')
    setClockTo(NOW, false)
    await seedIfNeeded({ now: NOW, force: true })
    const message = await db.messages.filter((m) => m.kind === 'text').first()
    if (!message) throw new Error('예시 데이터에 글 메시지가 없다')
    useEditSheets.setState({ entries: [] })
    const sheets = () => useEditSheets.getState().entries.filter((e) => e.kind === 'edit')
    const fallback = { name: '방', avatar: BLUE }
    openMessageSheet(message.id, fallback)
    openMessageSheet(message.id, fallback)
    await vi.waitFor(() => expect(sheets()).toHaveLength(1))
    // 두 번째 요청이 늦게 열리지도 않는다
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(sheets()).toHaveLength(1)
    openMessageSheet(message.id, fallback)
    await vi.waitFor(() => expect(sheets()).toHaveLength(2))
    useEditSheets.setState({ entries: [] })
  })
})
