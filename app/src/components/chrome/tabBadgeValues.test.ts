import { renderHook, waitFor } from '@testing-library/react'
import { act } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { TAB_BADGE_CONTENT } from '@/components/chrome/content'
import { autoUnreadTotal, readUnreadTotal, useTabBadges } from '@/components/chrome/tabBadges'
import { resolveTabBadges, useChatsBadgeCount, useTabBadgeValues } from '@/components/chrome/tabBadgeValues'
import { loadContentCache, resetContent, setContent } from '@/data/content'
import { db } from '@/data/db'

beforeEach(async () => {
  await db.content.clear()
  await loadContentCache()
  useTabBadges.setState({ auto: 0, known: false })
})

describe('resolveTabBadges', () => {
  it('저장한 값이 없으면 채팅 = 안 읽은 수 합계, 지금·더보기 = 기준 값', () => {
    expect(resolveTabBadges({}, 42)).toEqual({ chats: 42, now: TAB_BADGE_CONTENT.now, moreDot: TAB_BADGE_CONTENT.moreDot })
  })
  it('chats 가 null·없음이면 자동, 숫자면 그 숫자(0 = 숨김)', () => {
    expect(resolveTabBadges({ now: 0, moreDot: false }, 7).chats).toBe(7)
    expect(resolveTabBadges({ now: 0, moreDot: false, chats: null }, 7).chats).toBe(7)
    expect(resolveTabBadges({ chats: 1500 }, 7).chats).toBe(1500)
    expect(resolveTabBadges({ chats: 0 }, 7).chats).toBe(0)
    expect(resolveTabBadges({ now: 0, moreDot: false }, 7)).toMatchObject({ now: 0, moreDot: false })
  })
  it('깨진 칸은 그 칸만 기본값(채팅은 자동)으로', () => {
    const broken = { chats: '3', now: -1, moreDot: 'yes' } as unknown as Parameters<typeof resolveTabBadges>[0]
    expect(resolveTabBadges(broken, 5)).toEqual({ chats: 5, now: TAB_BADGE_CONTENT.now, moreDot: TAB_BADGE_CONTENT.moreDot })
    expect(resolveTabBadges({ chats: 2.7, now: Number.NaN }, 5)).toEqual({ chats: 2, now: TAB_BADGE_CONTENT.now, moreDot: TAB_BADGE_CONTENT.moreDot })
  })
})

describe('자동 값(안 읽은 수 합계)', () => {
  it('읽기 전에는 기준 화면 숫자가 아니다: prepareData 전이면 0(배지 없음), 읽은 뒤에는 그 값', () => {
    // 테스트에서는 prepareData() 를 부르지 않으므로 읽어 둔 값이 없다
    expect(autoUnreadTotal({ auto: 0, known: false })).toBe(0)
    expect(readUnreadTotal()).toBe(0)
    act(() => useTabBadges.getState().setUnreadTotal(31))
    expect(readUnreadTotal()).toBe(31)
    act(() => useTabBadges.getState().setUnreadTotal(0))
    expect(readUnreadTotal()).toBe(0)
  })
})

describe('useTabBadgeValues / useChatsBadgeCount', () => {
  it('편집 메뉴가 저장한 값을 바로 따라간다(하단 배지와 "안읽음" 칩이 같은 숫자)', async () => {
    act(() => useTabBadges.getState().setUnreadTotal(12))
    const values = renderHook(() => useTabBadgeValues())
    const chip = renderHook(() => useChatsBadgeCount())
    expect(values.result.current).toEqual({ chats: 12, now: TAB_BADGE_CONTENT.now, moreDot: TAB_BADGE_CONTENT.moreDot })
    expect(chip.result.current).toBe(12)

    await act(() => setContent('chrome.tabBadges', { now: 3, moreDot: false, chats: 2000 }))
    await waitFor(() => expect(values.result.current).toEqual({ chats: 2000, now: 3, moreDot: false }))
    expect(chip.result.current).toBe(2000)

    await act(() => setContent('chrome.tabBadges', { now: 3, moreDot: false, chats: null }))
    await waitFor(() => expect(chip.result.current).toBe(12))
    act(() => useTabBadges.getState().setUnreadTotal(5))
    expect(chip.result.current).toBe(5)

    await act(() => resetContent('chrome.tabBadges'))
    await waitFor(() => expect(values.result.current).toEqual({ chats: 5, now: TAB_BADGE_CONTENT.now, moreDot: TAB_BADGE_CONTENT.moreDot }))
  })
})
