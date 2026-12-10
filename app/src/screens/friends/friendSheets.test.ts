import { describe, expect, it } from 'vitest'
import type { Friend } from '@/data/types'
import { newFriendView, normalizeBirthday, NEW_FRIEND_AVATAR, toFriendFields, toFriendView } from '@/screens/friends/friendSheets'

/*
 * 친구 편집 시트의 값 바꾸기(저장된 꼴 ↔ 시트의 꼴). 시트 자체(열기·저장 단추)는 edit-core 의 시험이 본다.
 */

const friend = (over: Partial<Friend> = {}): Friend => ({
  id: 'friend-x',
  name: '가나',
  avatar: { kind: 'default', tone: 'mint' },
  addedAt: 1_000,
  ...over,
})

describe('normalizeBirthday', () => {
  it('여러 꼴을 MM-DD 로', () => {
    expect(normalizeBirthday('12-25')).toBe('12-25')
    expect(normalizeBirthday('12/25')).toBe('12-25')
    expect(normalizeBirthday('12.25')).toBe('12-25')
    expect(normalizeBirthday(' 3 - 1 ')).toBe('03-01')
    expect(normalizeBirthday('1225')).toBe('12-25')
    expect(normalizeBirthday('2-29')).toBe('02-29')
  })
  it('빈 글자 = 없음(undefined), 알아볼 수 없음 = null', () => {
    expect(normalizeBirthday('')).toBeUndefined()
    expect(normalizeBirthday('   ')).toBeUndefined()
    expect(normalizeBirthday('13-01')).toBeNull()
    expect(normalizeBirthday('04-31')).toBeNull()
    expect(normalizeBirthday('0-10')).toBeNull()
    expect(normalizeBirthday('생일')).toBeNull()
    expect(normalizeBirthday('123')).toBeNull()
  })
})

describe('친구 ↔ 시트 값', () => {
  it('없는 칸은 빈 글자, updated 는 profileUpdatedAt 이 있는지', () => {
    expect(toFriendView(friend())).toEqual({
      name: '가나',
      avatar: { kind: 'default', tone: 'mint' },
      statusMessage: '',
      birthday: '',
      phone: '',
      updated: false,
      addedAt: 1_000,
    })
    const full = toFriendView(friend({ statusMessage: '상태', birthday: '01-02', phone: '0100', profileUpdatedAt: 5 }))
    expect(full).toMatchObject({ statusMessage: '상태', birthday: '01-02', phone: '0100', updated: true })
  })

  it('저장: 다듬고 빈 글자는 undefined(그 칸을 지움)', () => {
    const v = { ...toFriendView(friend()), name: '  다라 ', statusMessage: ' ', birthday: '3/1', phone: '010-12 34' }
    expect(toFriendFields(v, undefined, 9_000)).toEqual({
      name: '다라',
      avatar: { kind: 'default', tone: 'mint' },
      statusMessage: undefined,
      birthday: '03-01',
      phone: '0101234',
      profileUpdatedAt: undefined,
      addedAt: 1_000,
    })
  })

  it('업데이트 프로필: 새로 켜면 지금, 켜져 있던 것은 원래 시각, 끄면 지움', () => {
    const v = { ...toFriendView(friend()), updated: true }
    expect(toFriendFields(v, undefined, 9_000).profileUpdatedAt).toBe(9_000)
    expect(toFriendFields(v, 5, 9_000).profileUpdatedAt).toBe(5)
    expect(toFriendFields({ ...v, updated: false }, 5, 9_000).profileUpdatedAt).toBeUndefined()
  })

  it('틀린 값은 Error(시트가 알림으로 보인다)', () => {
    const v = toFriendView(friend())
    expect(() => toFriendFields({ ...v, name: '  ' }, undefined, 0)).toThrow('이름')
    expect(() => toFriendFields({ ...v, birthday: '13-40' }, undefined, 0)).toThrow('생일')
  })

  it('새 친구의 처음 값: 빈 이름, 파란 기본 그림, 시각 = 준 지금', () => {
    expect(newFriendView(7_000)).toEqual({
      name: '',
      avatar: NEW_FRIEND_AVATAR,
      statusMessage: '',
      birthday: '',
      phone: '',
      updated: false,
      addedAt: 7_000,
    })
  })
})
