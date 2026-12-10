import { describe, expect, it } from 'vitest'
import { planTabMove, tabOfPath, type TabEntry } from '@/components/chrome/tabNavigation'

const FEED = '/friends?view=feed'
const FRIENDS = '/friends'
const CHATS = '/chats'
const UNREAD = '/chats?filter=unread'

/** 순번 순서대로 적은 기록(undefined = 탭 틀 밖 화면) */
function history(...list: (TabEntry | undefined)[]) {
  return (idx: number) => list[idx]
}
const friends = (path = FEED): TabEntry => ({ tab: 'friends', path })
const chats = (path = CHATS): TabEntry => ({ tab: 'chats', path })

describe('tabOfPath', () => {
  it('탭 주소와 그 아래 주소(시트)는 그 탭, 나머지는 탭이 아니다', () => {
    expect(tabOfPath('/friends')).toBe('friends')
    expect(tabOfPath('/friends/add')).toBe('friends')
    expect(tabOfPath('/chats')).toBe('chats')
    expect(tabOfPath('/chats/new')).toBe('chats')
    expect(tabOfPath('/now')).toBe('now')
    expect(tabOfPath('/shop')).toBe('shop')
    expect(tabOfPath('/more')).toBe('more')
    expect(tabOfPath('/shopx')).toBeUndefined()
    expect(tabOfPath('/chat/room-1')).toBeUndefined()
    expect(tabOfPath('/search')).toBeUndefined()
    expect(tabOfPath('/friendsx')).toBeUndefined()
  })
})

describe('planTabMove — 하단 탭 누름(안드로이드: 시작 탭 = 친구)', () => {
  it('친구 → 채팅: 한 칸 쌓는다(채팅에서 뒤로 = 친구)', () => {
    expect(planTabMove({ idx: 0, ...friends() }, chats(), history(friends()))).toEqual({ kind: 'push', to: CHATS })
  })
  it('채팅 → 친구: 떠나왔던 친구 칸으로 되돌아간다(친구에서 뒤로 = 앱 밖)', () => {
    expect(planTabMove({ idx: 1, ...chats() }, friends(), history(friends(), chats()))).toEqual({ kind: 'back', delta: -1 })
  })
  it('채팅 탭 안에서 칩으로 쌓인 칸들을 건너 친구 칸으로 되돌아간다', () => {
    const h = history(friends(), chats(), chats(UNREAD))
    expect(planTabMove({ idx: 2, ...chats(UNREAD) }, friends(), h)).toEqual({ kind: 'back', delta: -2 })
  })
  it('채팅 "안읽음"에서 채팅 탭: 채팅 탭의 첫 칸으로 되돌아간다', () => {
    const h = history(friends(), chats(), chats(UNREAD))
    expect(planTabMove({ idx: 2, ...chats(UNREAD) }, chats(), h)).toEqual({ kind: 'back', delta: -1 })
  })
  it('친구 칩(소식 → 친구)을 거친 뒤에도 그 친구 칸으로 되돌아간다', () => {
    const h = history(friends(FEED), friends(FRIENDS), chats())
    expect(planTabMove({ idx: 2, ...chats() }, friends(FRIENDS), h)).toEqual({ kind: 'back', delta: -1 })
  })
  it('지금 보는 주소와 같으면 아무 일도 없다(기록이 늘지 않는다)', () => {
    expect(planTabMove({ idx: 0, ...friends() }, friends(), history(friends()))).toEqual({ kind: 'none' })
    expect(planTabMove({ idx: 1, ...chats() }, chats(), history(friends(), chats()))).toEqual({ kind: 'none' })
  })
  it('되돌아갈 칸을 모르면(채팅 탭 주소로 바로 엶·새로 고침) 지금 칸을 바꾼다', () => {
    expect(planTabMove({ idx: 0, ...chats() }, friends(), history(chats()))).toEqual({ kind: 'replace', to: FEED })
    expect(planTabMove({ idx: 3, ...chats() }, friends(), history())).toEqual({ kind: 'replace', to: FEED })
    expect(planTabMove({ idx: 0, ...chats(UNREAD) }, chats(), history(chats(UNREAD)))).toEqual({ kind: 'replace', to: CHATS })
  })
  it('바로 아래 칸이 탭 틀 밖 화면이면(채팅방에서 채팅 탭으로 온 경우) 되돌아가지 않고 바꾼다', () => {
    const h = history(friends(), undefined, chats())
    expect(planTabMove({ idx: 2, ...chats() }, friends(), h)).toEqual({ kind: 'replace', to: FEED })
  })
})
