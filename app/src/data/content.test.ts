import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { loadContentCache, readContent, resetContent, setContent, useContent } from '@/data/content'
import { db } from '@/data/db'

/** 어느 묶음 content.ts 의 기본값 같은 것 */
const AD_DEFAULTS = [{ title: '기본 광고', image: '/assets/chats/ad.png' }]
const BADGE_DEFAULTS = { now: 25, moreDot: true }

beforeEach(async () => {
  await db.content.clear()
  await loadContentCache()
})

describe('useContent', () => {
  it('바꾼 값이 없으면 기본값 그대로(같은 객체)', () => {
    const { result } = renderHook(() => useContent('chats.adCards', AD_DEFAULTS))
    expect(result.current).toBe(AD_DEFAULTS)
  })
  it('바꾸면 바꾼 값, 되돌리면 기본값', async () => {
    const { result } = renderHook(() => useContent('chats.adCards', AD_DEFAULTS))
    await setContent('chats.adCards', [{ title: '새 광고', image: 'img:photo-1' }])
    await waitFor(() => expect(result.current).toEqual([{ title: '새 광고', image: 'img:photo-1' }]))
    await resetContent('chats.adCards')
    await waitFor(() => expect(result.current).toBe(AD_DEFAULTS))
  })
  it('빈 배열·0·false 같은 값도 바꾼 값이다', async () => {
    const ads = renderHook(() => useContent('chats.adCards', AD_DEFAULTS))
    const badges = renderHook(() => useContent('chrome.tabBadges', BADGE_DEFAULTS))
    await setContent('chats.adCards', [])
    await setContent('chrome.tabBadges', { now: 0, moreDot: false })
    await waitFor(() => expect(ads.result.current).toEqual([]))
    await waitFor(() => expect(badges.result.current).toEqual({ now: 0, moreDot: false }))
  })
  it('모양이 틀린 저장 값(배열 자리에 글자, 객체 자리에 숫자 등)은 무시하고 기본값', async () => {
    await db.content.put({ key: 'chats.adCards', value: '깨진 값' })
    await db.content.put({ key: 'chrome.tabBadges', value: 3 })
    await loadContentCache()
    expect(renderHook(() => useContent('chats.adCards', AD_DEFAULTS)).result.current).toBe(AD_DEFAULTS)
    expect(renderHook(() => useContent('chrome.tabBadges', BADGE_DEFAULTS)).result.current).toBe(BADGE_DEFAULTS)
  })
  it('null 은 "숨김"으로 받는다(기본값의 형이 X | null 인 내용)', async () => {
    const AD_OR_NONE: { title: string } | null = { title: '기본 광고' }
    const { result } = renderHook(() => useContent('search.ad', AD_OR_NONE))
    await setContent('search.ad', null)
    await waitFor(() => expect(result.current).toBeNull())
  })
  it('앱을 열 때 읽어 두므로 첫 그림부터 바꾼 값이다(기본값이 깜빡이지 않는다)', async () => {
    await db.content.put({ key: 'chrome.tabBadges', value: { now: 3, moreDot: false } })
    await loadContentCache()
    const seen: unknown[] = []
    renderHook(() => {
      const value = useContent('chrome.tabBadges', BADGE_DEFAULTS)
      seen.push(value)
      return value
    })
    expect(seen[0]).toEqual({ now: 3, moreDot: false })
  })
  it('readContent: 훅 밖에서 지금 값', async () => {
    expect(readContent('chrome.tabBadges', BADGE_DEFAULTS)).toBe(BADGE_DEFAULTS)
    await setContent('chrome.tabBadges', { now: 7, moreDot: true })
    await waitFor(() => expect(readContent('chrome.tabBadges', BADGE_DEFAULTS)).toEqual({ now: 7, moreDot: true }))
  })
  it('setContent 에 값이 없으면 실패(되돌리기는 resetContent)', async () => {
    await expect(setContent('chats.adCards', undefined)).rejects.toThrow()
  })
})
