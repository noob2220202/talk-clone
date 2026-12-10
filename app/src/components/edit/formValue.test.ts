// 편집 시트의 값 다루기: key 로 읽고 쓰기, 숫자 범위, 목록 더하기·지우기·순서, 날짜·시각 입력칸, 백업 파일 이름
import { describe, expect, it } from 'vitest'
import type { Field } from '@/components/edit/editTypes'
import {
  backupFileName,
  clampNumber,
  fromDateTimeInputs,
  getAt,
  listAdd,
  listMove,
  listRemove,
  listReplace,
  normalizeDraft,
  parseNumberText,
  setAt,
  toDateInput,
  toHexColor,
  toTimeInput,
} from '@/components/edit/formValue'

describe('getAt / setAt', () => {
  const room = { title: '모임', bot: { enabled: false }, tags: ['a', 'b'] }

  it('칸 이름과 점으로 이은 안쪽 칸을 읽는다', () => {
    expect(getAt(room, 'title')).toBe('모임')
    expect(getAt(room, 'bot.enabled')).toBe(false)
    expect(getAt(room, 'tags.1')).toBe('b')
    expect(getAt(room, 'nope.deep')).toBeUndefined()
    expect(getAt(room, '')).toBe(room)
  })

  it('쓰기는 새 객체를 돌려주고 원래 값은 그대로 둔다', () => {
    const next = setAt(room, 'bot.enabled', true) as typeof room
    expect(next.bot.enabled).toBe(true)
    expect(room.bot.enabled).toBe(false)
    // 고치지 않은 칸은 같은 객체를 그대로 쓴다
    expect(next.tags).toBe(room.tags)
  })

  it('없는 길은 만들어 가며 쓴다', () => {
    expect(setAt({}, 'bot.delayMs', 1000)).toEqual({ bot: { delayMs: 1000 } })
    expect(setAt(undefined, 'name', '홍길동')).toEqual({ name: '홍길동' })
  })

  it('빈 key 는 값 전체를 바꾼다(글자 하나짜리 목록 항목)', () => {
    expect(setAt('옛 글', '', '새 글')).toBe('새 글')
  })

  it('배열 안 칸도 쓴다', () => {
    expect(setAt({ tags: ['a', 'b'] }, 'tags.0', 'z')).toEqual({ tags: ['z', 'b'] })
  })
})

describe('숫자', () => {
  it('범위 안으로 맞춘다', () => {
    expect(clampNumber(5, 0, 3)).toBe(3)
    expect(clampNumber(-2, 0, 3)).toBe(0)
    expect(clampNumber(2, 0, 3)).toBe(2)
    expect(clampNumber(1e9)).toBe(1e9)
    expect(clampNumber(Number.NaN, 1)).toBe(1)
  })

  it('입력칸 글자를 숫자로 읽는다', () => {
    expect(parseNumberText('1,234')).toBe(1234)
    expect(parseNumberText(' 12 ')).toBe(12)
    expect(parseNumberText('-3')).toBe(-3)
    expect(parseNumberText('2.5')).toBe(2.5)
    expect(parseNumberText('')).toBeNull()
    expect(parseNumberText('-')).toBeNull()
    expect(parseNumberText('12a')).toBeNull()
  })

  it('저장 전 정리에서 숫자 필드를 범위로 맞춘다(목록 항목 안까지)', () => {
    const fields: Field[] = [
      { kind: 'number', key: 'unread', label: '안 읽은 수', min: 0, max: 999 },
      { kind: 'list', key: 'ads', label: '광고', newItem: () => ({ count: 0 }), item: [{ kind: 'number', key: 'count', label: '수', min: 1 }] },
    ]
    const value = { unread: 1200, ads: [{ count: 0 }, { count: 5 }], other: 'x' }
    expect(normalizeDraft(fields, value)).toEqual({ unread: 999, ads: [{ count: 1 }, { count: 5 }], other: 'x' })
    // 고칠 것이 없으면 같은 객체
    const ok = { unread: 3, ads: [{ count: 2 }] }
    expect(normalizeDraft(fields, ok)).toBe(ok)
  })
})

describe('목록', () => {
  const list = ['가', '나', '다']

  it('더하기', () => {
    expect(listAdd(list, '라')).toEqual(['가', '나', '다', '라'])
    expect(list).toEqual(['가', '나', '다'])
  })

  it('지우기', () => {
    expect(listRemove(list, 1)).toEqual(['가', '다'])
    expect(listRemove(list, 5)).toEqual(list)
  })

  it('순서 바꾸기', () => {
    expect(listMove(list, 0, 2)).toEqual(['나', '다', '가'])
    expect(listMove(list, 2, 1)).toEqual(['가', '다', '나'])
    // 맨 위에서 더 위로, 맨 아래에서 더 아래로는 그대로
    expect(listMove(list, 0, -1)).toEqual(list)
    expect(listMove(list, 2, 3)).toEqual(list)
  })

  it('한 칸 바꾸기', () => {
    expect(listReplace(list, 1, '너')).toEqual(['가', '너', '다'])
  })
})

describe('날짜·시각 입력칸(한국 시간)', () => {
  // 2026-12-09 19:08 (캡처 고정 시각)
  const ts = new Date(2026, 11, 9, 19, 8, 42).getTime()

  it('시각을 입력칸 값으로', () => {
    expect(toDateInput(ts)).toBe('2026-12-09')
    expect(toTimeInput(ts)).toBe('19:08')
  })

  it('입력칸 값을 시각으로(초는 0)', () => {
    expect(fromDateTimeInputs('2026-12-09', '19:08')).toBe(new Date(2026, 11, 9, 19, 8).getTime())
    expect(fromDateTimeInputs('2026-12-31', '23:59')).toBe(new Date(2026, 11, 31, 23, 59).getTime())
    expect(fromDateTimeInputs('', '19:08')).toBeNull()
    expect(fromDateTimeInputs('2026-12-09', '')).toBeNull()
  })

  it('백업 파일 이름에 날짜·시각이 들어간다', () => {
    expect(backupFileName(new Date(2026, 11, 10, 1, 30).getTime())).toBe('talk-backup-20261210-0130.json')
  })
})

describe('색 값', () => {
  it("'#rgb'·'#RRGGBB' 를 '#rrggbb' 로, 그 밖은 null(색 고르기 칸은 '#rrggbb' 만 받는다)", () => {
    expect(toHexColor('#FEE500')).toBe('#fee500')
    expect(toHexColor('#abc')).toBe('#aabbcc')
    expect(toHexColor(' #191919 ')).toBe('#191919')
    expect(toHexColor('rgb(0,0,0)')).toBeNull()
    expect(toHexColor(undefined)).toBeNull()
  })
})
