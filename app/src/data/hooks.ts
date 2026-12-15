/**
 * 읽기 훅. dexie-react-hooks 의 useLiveQuery 를 감쌌다.
 * - 저장소가 바뀌면(같은 탭이든 다른 탭이든) 다시 읽어 화면을 새로 그린다.
 * - 처음 읽기가 끝나기 전에는 undefined 를 돌려준다. 목록 훅은 빈 배열을 기본값으로 준다.
 *   prepareData() 가 끝난 뒤에 화면이 그려지므로 보통은 아주 잠깐이다.
 */
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/data/db'
import { SEED_META_KEY } from '@/data/seeding'
import { sumUnread } from '@/data/unreadTotal'
import { ME_ID, isListedFriend, type ChatRoom, type FeedPost, type Friend, type Me, type Message, type Post, type RecentSearch } from '@/data/types'
import { useNowPick } from '@/lib/clock'
import { sortByName } from '@/lib/hangul'
import { monthDayKey } from '@/lib/time'

const EMPTY: never[] = []

export function useMe(): Me | undefined {
  return useLiveQuery(() => db.me.get(ME_ID), [])
}

/** 친구 전체, 이름 순(가나다순. 정렬 규칙은 lib/hangul.ts 의 compareNames) */
export function useFriends(): Friend[] {
  return useLiveQuery(async () => sortByName(await db.friends.toArray(), (f) => f.name), [], EMPTY)
}

/** 친구 수. 목록 전체를 읽지 않는다(숨김·차단한 친구도 센다 — 친구 탭 머리줄은 useListedFriendCount) */
export function useFriendCount(): number | undefined {
  return useLiveQuery(() => db.friends.count(), [])
}

/** 친구 탭 목록에 나오는 친구(숨김·차단한 친구를 뺀 것), 이름 순. 영상 4: 숨기기·차단 뒤 목록에서 빠짐 */
export function useListedFriends(): Friend[] {
  return useLiveQuery(async () => sortByName(await db.friends.filter(isListedFriend).toArray(), (f) => f.name), [], EMPTY)
}

/** 친구 탭 머리줄 숫자("친구 1494" → 차단 뒤 "친구 1493", 영상 4). 숨김·차단한 친구는 세지 않는다 */
export function useListedFriendCount(): number | undefined {
  return useLiveQuery(() => db.friends.filter(isListedFriend).count(), [])
}

/** 숨긴 친구 관리: 친구 숨김·게시물 숨김인 친구, 이름 순 */
export function useHiddenFriends(): Friend[] {
  return useLiveQuery(
    async () => sortByName(await db.friends.filter((f) => f.status === 'hidden' || f.status === 'postsHidden').toArray(), (f) => f.name),
    [],
    EMPTY,
  )
}

/** 차단 친구 관리: 차단한 친구, 이름 순 */
export function useBlockedFriends(): Friend[] {
  return useLiveQuery(async () => sortByName(await db.friends.filter((f) => f.status === 'blocked').toArray(), (f) => f.name), [], EMPTY)
}

export function useFriend(id: string | undefined): Friend | undefined {
  return useLiveQuery(() => (id ? db.friends.get(id) : undefined), [id])
}

/** 업데이트 프로필: 바꾼 시각이 최근인 순서 */
export function useUpdatedFriends(): Friend[] {
  return useLiveQuery(async () => (await db.friends.orderBy('profileUpdatedAt').reverse().toArray()).filter(isListedFriend), [], EMPTY)
}

/**
 * 오늘이 생일인 친구, 이름 순. friends.jpg 에는 "오늘"인 친구만 보인다(다른 날 생일이 나오는지는 미확인).
 * '오늘'은 시계(@/lib/clock)에서 온다. 자정이 지나거나 시계를 다른 날로 맞추면 다시 찾는다(날짜가 그대로면 다시 그리지 않는다).
 */
export function useBirthdayFriends(): Friend[] {
  const today = useNowPick(monthDayKey)
  return useLiveQuery(
    async () => sortByName(await db.friends.filter((f) => f.birthday === today).toArray(), (f) => f.name),
    [today],
    EMPTY,
  )
}

/**
 * 채팅 탭 목록: 마지막 메시지가 최근인 순서.
 * 대화가 없는 방은 빠진다. 빈 1:1 방에 들어갔다 나와도 목록에 생기지 않는다(video1 t070 → t072).
 */
export function useRooms(): ChatRoom[] {
  return useLiveQuery(() => db.rooms.orderBy('lastMessageAt').reverse().toArray(), [], EMPTY)
}

/** 채팅 탭 "안읽음" 필터(video1 t080~t085) */
export function useUnreadRooms(): ChatRoom[] {
  return useLiveQuery(
    () => db.rooms.orderBy('lastMessageAt').reverse().filter((r) => r.unreadCount > 0).toArray(),
    [],
    EMPTY,
  )
}

/**
 * 채팅 탭 배지·"안읽음" 칩의 숫자(모든 방의 안 읽은 수 합).
 * 지금 탭 배지(24)·더보기 빨간 점은 여기서 세지 않는다. 그 탭들은 만들지 않으므로 화면 틀(chrome)의 기본값이다.
 */
export function useUnreadTotal(): number | undefined {
  return useLiveQuery(sumUnread, [])
}

export function useRoom(id: string | undefined): ChatRoom | undefined {
  return useLiveQuery(() => (id ? db.rooms.get(id) : undefined), [id])
}

/**
 * useRoom 과 같되 "없는 방"을 null 로 따로 준다: undefined = 아직 읽는 중, null = 저장소에 없는 방.
 * 주소로 없는 방에 들어오면 채팅방 화면이 목록으로 돌려보내야 해서 둘을 나눈다(docs/requests/room.md 1번).
 * id 가 없으면 찾을 방이 없으므로 null 이다.
 */
export function useRoomOrNull(id: string | undefined): ChatRoom | null | undefined {
  return useLiveQuery(async () => (id ? ((await db.rooms.get(id)) ?? null) : null), [id])
}

/** 방의 메시지, 오래된 것부터 */
export function useMessages(roomId: string | undefined): Message[] {
  return useLiveQuery(
    () =>
      roomId
        ? db.messages.where('[roomId+createdAt]').between([roomId, -Infinity], [roomId, Infinity]).toArray()
        : EMPTY,
    [roomId],
    EMPTY,
  )
}

/**
 * 소식 게시물, 최근 것부터. 쓴 사람(친구·나)의 지금 이름·그림을 authorName·authorAvatar 로 붙여 준다.
 * 쓴 사람이 저장소에 없는 게시물(친구를 지운 경우 등)은 빠진다. 기준에 그런 장면이 없어 정한 규칙이다.
 * 광고 게시물은 소식 화면의 고정 내용이라 여기 없다.
 */
export function useFeedPosts(): FeedPost[] {
  return useLiveQuery(
    async () => {
      const posts = await db.posts.orderBy('createdAt').reverse().toArray()
      const friendIds = [...new Set(posts.map((p) => p.authorId).filter((id) => id !== ME_ID))]
      const [friends, me] = await Promise.all([db.friends.bulkGet(friendIds), db.me.get(ME_ID)])
      const authors = new Map<string, Pick<Friend, 'name' | 'avatar'>>()
      // 숨김·게시물 숨김·차단한 친구의 글은 소식에서 뺀다(영상 4 "친구 목록과 소식에서 이 친구를 숨길게요")
      friends.forEach((f) => {
        if (f && f.status === undefined) authors.set(f.id, f)
      })
      if (me) authors.set(ME_ID, me)
      return posts.flatMap((post) => {
        const author = authors.get(post.authorId)
        return author ? [{ ...post, authorName: author.name, authorAvatar: author.avatar }] : []
      })
    },
    [],
    EMPTY,
  )
}

/** 게시물 줄 세우기: 최근 것부터, 같은 시각이면 id 순(그리는 순서가 매번 같도록) */
export function sortPostsNewestFirst(posts: Post[]): Post[] {
  return [...posts].sort((a, b) => b.createdAt - a.createdAt || a.id.localeCompare(b.id))
}

/**
 * 한 사람(친구 id 또는 나 = ME_ID)이 쓴 게시물, 최근 것부터(posts 표의 authorId 색인). 프로필 화면의 게시물 칸이 쓴다.
 * 읽는 중이면 undefined(프로필이 "게시물 없음"을 잠깐 그리지 않게), authorId 가 없으면 빈 배열.
 */
export function usePostsByAuthor(authorId: string | undefined): Post[] | undefined {
  return useLiveQuery(async () => {
    if (!authorId) return EMPTY
    return sortPostsNewestFirst(await db.posts.where('authorId').equals(authorId).toArray())
  }, [authorId])
}

/**
 * 예시 데이터에서 시작한 계정인가. 읽는 중이면 undefined.
 * meta 'seed'(SEED_META_KEY, 예시 데이터를 심은 판)는 예시 데이터를 심을 때 적히고 빈 계정 만들기("모두 지우기")에서 지워진다
 * (data/seeding.ts writeSampleData · writeEmptyAccount). 예시 데이터를 고쳐 사용자 데이터('user')가 되어도 남으므로 "예시에서 시작함"을 알 수 있다.
 * 데이터 층 밖에 둔 예시 내용(지금 탭 오픈채팅 줄·오픈채팅방)을 보일지 정하는 데 쓴다(2026-12-11, docs/requests/video3-now.md 1).
 */
export function useStartedFromSample(): boolean | undefined {
  return useLiveQuery(async () => (await db.meta.get(SEED_META_KEY)) !== undefined, [])
}

/** 최근 검색어, 최근 것부터(video1 t089 "최근 검색" 칩) */
export function useRecentSearches(): RecentSearch[] {
  return useLiveQuery(() => db.recentSearches.orderBy('searchedAt').reverse().toArray(), [], EMPTY)
}
