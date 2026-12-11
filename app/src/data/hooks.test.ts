import { renderHook, waitFor } from '@testing-library/react'
import { beforeAll, describe, expect, it } from 'vitest'
import { sendMessage } from '@/data/actions'
import { getUnreadTotalSnapshot, prepareData } from '@/data/bootstrap'
import { db } from '@/data/db'
import { useFeedPosts, useFriendCount, useMessages, useRecentSearches, useRoomOrNull, useRooms, useUnreadTotal } from '@/data/hooks'

beforeAll(async () => {
  await prepareData()
})

describe('읽기 훅', () => {
  it('prepareData 뒤 목록·수량이 보인다', async () => {
    const rooms = renderHook(() => useRooms())
    const total = renderHook(() => useUnreadTotal())
    const friends = renderHook(() => useFriendCount())
    await waitFor(() => expect(rooms.result.current.length).toBeGreaterThan(0))
    await waitFor(() => expect(total.result.current).toBe(124))
    await waitFor(() => expect(friends.result.current).toBe(1496))
  })
  it('첫 그림용 안 읽은 수 합계', () => {
    expect(getUnreadTotalSnapshot()).toBe(124)
  })
  it('소식 게시물: 최근 것부터, 쓴 사람의 이름·그림이 붙는다', async () => {
    const posts = renderHook(() => useFeedPosts())
    // 소식 5개 뒤에 친구 프로필 길 게시물 13개(소식 글보다 오래됨, seed/profile.ts)가 붙는다
    await waitFor(() => expect(posts.result.current).toHaveLength(18))
    expect(posts.result.current.slice(0, 5).map((p) => p.authorName)).toEqual([
      '민지',
      '민지',
      '햇살가득한오후',
      '햇살가득한오후',
      '햇살가득한오후',
    ])
    expect(posts.result.current.slice(5).every((p) => p.authorName === '햇살가득한오후' && p.id.startsWith('post-profile-'))).toBe(true)
    expect(posts.result.current[0]).toMatchObject({ id: 'post-1', kind: 'profileUpdate', likeCount: 2 })
    expect(posts.result.current[0].authorAvatar).toEqual({ kind: 'placeholder', hue: 340 })
  })
  it('최근 검색어: 최근 것부터', async () => {
    const recent = renderHook(() => useRecentSearches())
    await waitFor(() => expect(recent.result.current.map((r) => r.query)).toEqual(['날씨', '주말여행', '맛집 추천', '영화관']))
  })
  it('useRoomOrNull: 있는 방은 방, 없는 방은 null', async () => {
    const found = renderHook(() => useRoomOrNull('general'))
    const missing = renderHook(() => useRoomOrNull('no-such-room'))
    await waitFor(() => expect(found.result.current?.title).toBe('하늘'))
    await waitFor(() => expect(missing.result.current).toBeNull())
  })
  it('개발 모드에서는 window.__talkDb 로 저장소를 연다', () => {
    expect(import.meta.env.DEV).toBe(true)
    expect(window.__talkDb).toBe(db)
  })
  it('쓰면 훅이 다시 읽는다', async () => {
    const messages = renderHook(() => useMessages('direct-c'))
    const rooms = renderHook(() => useRooms())
    await waitFor(() => expect(messages.result.current.length).toBeGreaterThan(0))
    const before = messages.result.current.length
    await sendMessage('direct-c', '방금 보낸 글')
    await waitFor(() => expect(messages.result.current).toHaveLength(before + 1))
    // 방금 보낸 방이 목록 맨 위로 올라온다.
    await waitFor(() => expect(rooms.result.current[0]?.id).toBe('direct-c'))
  })
})
