import { describe, expect, it } from 'vitest'
import { GAP, LIST_TOP_GAP } from '@/screens/room/metrics'
import { buildSampleOpenRooms, sanitizeOpenRooms, type OpenMessage } from '@/screens/room-open/content'
import { NOTICE } from '@/screens/room-open/metrics'
import { buildOpenRows } from '@/screens/room-open/rows'

const AT = new Date(2026, 6, 15, 11, 22).getTime()

function msg(id: string, sender: string, at: number, kind: OpenMessage['kind'] = 'text'): OpenMessage {
  return { id, kind, sender, avatar: { kind: 'default', tone: 'blue' }, host: false, text: id, at, commentTo: '', quote: '', comments: 0 }
}

describe('buildOpenRows', () => {
  it('첫 글 앞에 날짜 줄, 안내 상자는 그 바로 아래(@123.5 의 순서)', () => {
    const rows = buildOpenRows([msg('a', '', AT)], true)
    expect(rows.map((r) => r.type)).toEqual(['date', 'notice', 'message'])
    expect(rows[0].gapTop).toBe(LIST_TOP_GAP)
    expect(rows[1].gapTop).toBe(NOTICE.gapTop)
    expect(rows[2].gapTop).toBe(NOTICE.gapBottom)
  })

  it('같은 사람·같은 분은 한 묶음(첫 글·마지막 글 표시), 내 글 다음 상대 묶음은 22.5', () => {
    const rows = buildOpenRows([msg('a', '', AT), msg('b', '모모', AT), msg('c', '모모', AT + 20_000), msg('d', '모모', AT + 60_000)], false)
    const messages = rows.filter((r) => r.type === 'message')
    expect(messages.map((r) => [r.first, r.last])).toEqual([
      [true, true],
      [true, false],
      [false, true],
      [true, true],
    ])
    expect(messages[1].gapTop).toBe(GAP.meToOther)
    expect(messages[2].gapTop).toBe(GAP.inGroup)
    expect(messages[3].gapTop).toBe(GAP.betweenGroups)
  })

  it('시각 순으로 놓고, 안내 줄은 묶음을 끊는다', () => {
    const rows = buildOpenRows([msg('late', '모모', AT + 1000), msg('sys', '', AT + 500, 'system'), msg('early', '모모', AT)], false)
    expect(rows.map((r) => (r.type === 'message' || r.type === 'system' ? r.message.id : r.type))).toEqual(['date', 'early', 'sys', 'late'])
    const late = rows[3]
    expect(late.type === 'message' && late.first).toBe(true)
  })

  it('글이 없으면 줄도 없다(안내 상자를 켜도)', () => {
    expect(buildOpenRows([], true)).toEqual([])
  })
})

describe('sanitizeOpenRooms', () => {
  it('꼴이 틀린 칸은 빼거나 기준의 첫 방 값으로', () => {
    const rooms = sanitizeOpenRooms([null, { id: 'x', title: 3, memberCount: -2, theme: 'red', state: 'gone', messages: [5, { kind: 'odd', comments: 1e9 }] }])
    expect(rooms).toHaveLength(1)
    expect(rooms[0]).toMatchObject({ id: 'x', title: '', memberCount: 0, theme: 'green', state: 'kicked' })
    expect(rooms[0].messages).toHaveLength(1)
    expect(rooms[0].messages[0]).toMatchObject({ kind: 'text', sender: '', comments: 99_999 })
    expect(sanitizeOpenRooms('nope')).toEqual([])
  })

  it('예시 방은 지금 탭 예시 줄의 openId 와 같은 id', () => {
    expect(buildSampleOpenRooms(AT).map((r) => r.id)).toEqual(['open-1', 'open-2'])
  })
})
