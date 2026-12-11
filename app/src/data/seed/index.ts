/**
 * [담당: data] 더미 데이터 전체를 만든다. 저장소에 넣는 일은 data/seeding.ts 가 한다.
 * buildSeed 는 순수 함수다: 같은 now·state 면 언제나 같은 결과(테스트가 확인한다).
 *
 * 내용은 담당 묶음별 파일에 있다(한 파일에 담당은 하나. docs/api/data.md "더미 파일 담당"):
 *   friends.ts(friends) · chats.ts(chats) · room.ts(room) · feed.ts(feed) · search.ts(search) · friend-add.ts(friend-add) · profile.ts(data — 친구 프로필 길)
 * 이 파일은 그것들을 모아 저장소 모양으로 바꾸고, 나머지 친구를 이름 생성기로 채운다.
 */
import type { AvatarSpec } from '@/data/avatar'
import { toLastMessage } from '@/data/preview'
import { DEFAULT_TONES, photo, tone } from '@/data/seed/avatars'
import { CHAT_FRIENDS, ROOMS, VIDEO_UNREAD } from '@/data/seed/chats'
import { FEED_FRIENDS, POSTS } from '@/data/seed/feed'
import { EMPTY_ROOM, PHONE_FRIENDS } from '@/data/seed/friend-add'
import { BIRTHDAY_FRIENDS, FRIEND_COUNT, LIST_TOP_FRIENDS, O_SECTION_FRIENDS, UPDATED_FRIENDS } from '@/data/seed/friends'
import { ME } from '@/data/seed/me'
import { PROFILE_FRIEND_EXTRAS, PROFILE_POSTS, PROFILE_ROOM, PROFILE_ROOM_MESSAGES } from '@/data/seed/profile'
import { createRng, makeFriendName, makeStatus } from '@/data/seed/random'
import { ROOM_MESSAGES } from '@/data/seed/room'
import { RECENT_SEARCHES, SEARCH_FRIENDS, SEARCH_MESSAGES } from '@/data/seed/search'
import type { FriendSeed, MessageSeed, RoomSeed } from '@/data/seed/shapes'
import { monthDayOf, stamp } from '@/data/seed/when'
import { ME_ID, SYSTEM_SENDER_ID, type ChatRoom, type Friend, type Me, type Message, type Post, type RecentSearch } from '@/data/types'

/**
 * 더미의 판 번호. seed/ 아래 파일이 바뀌면 data 가 1 올린다(이 파일은 data 담당이라, 다른 담당은 data 에 알린다).
 * 저장소가 예시 데이터이고 심어 둔 판과 다르면 prepareData() 가 예시 데이터를 다시 심는다.
 * 사용자 데이터(편집했거나 보낸 글이 있음)와 빈 계정은 판이 달라도 건드리지 않는다(docs/EDITING.md 2.5절, data/bootstrap.ts).
 * 캡처·테스트는 늘 빈 저장소에서 시작하므로 판 번호와 상관없이 바뀐 더미가 바로 보인다.
 * 2: 알림톡·오픈채팅을 뺐고, 명세 4절 더미로 바꿨고, 게시물·최근 검색어를 더했다.
 * 6: 2차 개인정보 재점검(2026-12-10)으로 친구·채팅·연락처 더미 이름을 다시 지었다(기준 이름의 짜임을 따르던 값).
 * 7: 검색 "남" 메시지 0번(12월 7일 일반 방)을 상대 글로 바꿨다(결과 줄 그림이 기준처럼 파랑 기본 그림 — seed/search.ts).
 * 8: 마지막 개인정보 점검(2026-12-10)으로 친구·소식·채팅·검색 더미 몇 개를 다시 지었다(기준 값의 짜임을 따르거나 기준 이름을 품던 값).
 * 9: 채널 방 11개의 그림을 영상에서 자른 로고(지운 파일)에서 자리 표시 photo(hue)로 바꿨다(2026-12-11, seed/chats.ts — docs/requests/video3-chrome.md 1).
 * 10: 나에 설정 화면의 전화번호·이메일(가짜 값)을 더했다(2026-12-11, seed/me.ts — 화면 내용 기본값에 있던 것을 데이터로 옮김).
 *     친구 프로필 길을 더했다(seed/profile.ts — 소식 쓴 사람과의 1:1 방, 배경 자리, 게시물 13개).
 */
export const SEED_VERSION = 10

/**
 * 어느 순간의 모습으로 심을지.
 * - screenshot: chats.jpg(19:08). 채팅 배지 124
 * - video     : video1·video2(6:57~7:02). 채팅 목록 맨 위 방을 읽기 전이라 배지 128
 * 플래그 seedState 로 고른다(bootstrap.ts).
 */
export type SeedState = 'screenshot' | 'video'

export interface SeedData {
  me: Me
  friends: Friend[]
  rooms: ChatRoom[]
  /** 방마다 오래된 것부터. id 는 저장할 때 붙는다 */
  messages: Omit<Message, 'id'>[]
  /** 최근 것부터 */
  posts: Post[]
  /** 최근 것부터 */
  recentSearches: RecentSearch[]
}

/** 저장소에 적어 두는 판 이름 */
export function seedKey(state: SeedState): string {
  return `v${SEED_VERSION}:${state}`
}

const HOUR = 3_600_000
const DAY = 24 * HOUR

/** 고정 친구(담당 묶음별 파일의 친구를 모은 것). 이름 생성기로 채우는 친구는 이 뒤에 붙는다 */
const FIXED_FRIENDS: FriendSeed[] = [
  ...UPDATED_FRIENDS,
  ...BIRTHDAY_FRIENDS,
  ...LIST_TOP_FRIENDS,
  ...O_SECTION_FRIENDS,
  ...CHAT_FRIENDS,
  ...PHONE_FRIENDS,
  ...FEED_FRIENDS,
  ...SEARCH_FRIENDS,
]

/** 이름 생성기의 씨앗(아무 값. 바꾸면 생성 이름이 모두 바뀐다) */
const NAME_SEED = 20261209

function buildFriends(now: number): Friend[] {
  const fixed = FIXED_FRIENDS.map((seed, i): Friend => {
    const { birthdayToday, profileUpdated, ...rest } = seed
    // 다른 묶음 파일의 친구에게 덧붙이는 칸(프로필 길의 배경 — seed/profile.ts)
    const friend: Friend = { ...rest, ...PROFILE_FRIEND_EXTRAS[seed.id], addedAt: now - (400 + i) * DAY }
    if (birthdayToday) friend.birthday = monthDayOf(now)
    if (profileUpdated) friend.profileUpdatedAt = stamp(now, profileUpdated)
    return friend
  })
  const rng = createRng(NAME_SEED)
  const generated: Friend[] = []
  for (let i = 0; generated.length < FRIEND_COUNT - fixed.length; i++) {
    const status = makeStatus(rng)
    generated.push({
      id: `friend-${String(i + 1).padStart(4, '0')}`,
      name: makeFriendName(rng),
      ...(status ? { statusMessage: status } : {}),
      avatar: rng.chance(0.45) ? photo(rng.int(360)) : tone(rng.pick(DEFAULT_TONES)),
      // 최근에 추가한 친구부터 하루 반 간격으로 거슬러 올라간다("친구추가순" 정렬이 의미 있게).
      addedAt: now - (i + 1) * 36 * HOUR,
    })
  }
  return [...fixed, ...generated]
}

/** 마지막 한 줄만 적은 방: 안 읽은 수만큼 메시지가 있도록 앞에 짧은 글을 몇 개 둔다(방에 들어갔을 때 빈 방처럼 보이지 않게) */
const FILLER: Record<string, string> = {
  channel: '이번 주 소식을 전해 드려요.',
  direct: '혹시 시간 괜찮아?',
  group: '확인했습니다.',
  team: '확인했습니다.',
}

type Speech = Pick<Message, 'senderId' | 'senderName' | 'senderAvatar'>

/** 방 이름·그림: 적힌 값, 없으면(1:1 방) 상대 친구의 것 */
function roomFace(room: RoomSeed, friendsById: Map<string, Friend>): { title: string; avatar: AvatarSpec } {
  const friend = room.friendId ? friendsById.get(room.friendId) : undefined
  const title = room.title ?? friend?.name
  const avatar = room.avatar ?? friend?.avatar
  if (title === undefined || avatar === undefined) throw new Error(`방 ${room.id}: 이름·그림도 상대 친구도 없다`)
  return { title, avatar }
}

function speakerOf(room: RoomSeed, friendsById: Map<string, Friend>, from: MessageSeed['from']): Speech {
  if (from === 'me') return { senderId: ME_ID }
  if (from !== 'them') return { senderId: from.id, senderName: from.name, senderAvatar: from.avatar }
  const friend = room.friendId ? friendsById.get(room.friendId) : undefined
  if (friend) return { senderId: friend.id, senderName: friend.name, senderAvatar: friend.avatar }
  const face = roomFace(room, friendsById)
  return { senderId: room.id, senderName: face.title, senderAvatar: face.avatar }
}

function toMessage(room: RoomSeed, friendsById: Map<string, Friend>, seed: MessageSeed, now: number): Omit<Message, 'id'> {
  const kind = seed.kind ?? 'text'
  const message: Omit<Message, 'id'> = {
    roomId: room.id,
    // 앱 안내 문구는 보낸 사람이 없다.
    ...(kind === 'system' ? { senderId: SYSTEM_SENDER_ID } : speakerOf(room, friendsById, seed.from)),
    kind,
    createdAt: stamp(now, seed.at),
    // 기준 화면은 모두 읽힌 상태다(말풍선 옆 읽음 숫자가 없다 — room 명세). 자동 규칙(data/readCount.ts)이 1 을 세지 않게 0 으로 정해 둔다.
    unreadOverride: 0,
  }
  if (seed.text !== undefined) message.text = seed.text
  if (seed.emoticon !== undefined) message.emoticon = seed.emoticon
  if (seed.image) message.image = seed.image
  if (seed.reactions) message.reactions = seed.reactions
  if (seed.replyTo) message.replyTo = seed.replyTo
  return message
}

/** last 만 적은 방의 메시지. 메시지 수는 두 상태(스크린샷·영상)의 안 읽은 수 중 큰 쪽이라 상태가 달라도 대화는 같다 */
function simpleMessages(room: RoomSeed, friendsById: Map<string, Friend>, now: number): Omit<Message, 'id'>[] {
  if (!room.last) return []
  const { from, at, ...content } = room.last
  const speaker: MessageSeed['from'] = from ? { id: `${room.id}:${from.name}`, ...from } : 'them'
  const last = toMessage(room, friendsById, { from: speaker, at, ...content }, now)
  const count = Math.max(room.unread, VIDEO_UNREAD[room.id] ?? 0)
  const fillers: Omit<Message, 'id'>[] = []
  for (let i = count - 1; i >= 1; i--) {
    // 마지막 메시지보다 i x 7분 앞에. 날짜가 바뀌지 않을 만큼 작은 간격이다.
    const filler = toMessage(room, friendsById, { from: speaker, at, text: FILLER[room.kind] ?? FILLER.channel }, now)
    fillers.push({ ...filler, createdAt: last.createdAt - i * 7 * 60_000 })
  }
  return [...fillers, last]
}

export function buildSeed(now: number, state: SeedState = 'screenshot'): SeedData {
  const friends = buildFriends(now)
  const friendsById = new Map(friends.map((f) => [f.id, f]))
  const rooms: ChatRoom[] = []
  const messages: Omit<Message, 'id'>[] = []
  for (const seed of [...ROOMS, PROFILE_ROOM, EMPTY_ROOM]) {
    const detailed = ROOM_MESSAGES[seed.id] ?? PROFILE_ROOM_MESSAGES[seed.id]
    const own = detailed ? detailed.map((m) => toMessage(seed, friendsById, m, now)) : simpleMessages(seed, friendsById, now)
    const extra = (SEARCH_MESSAGES[seed.id] ?? []).map((m) => toMessage(seed, friendsById, m, now))
    // 검색용 메시지를 시각 순으로 끼운다(같은 시각이면 검색용이 앞). 마지막 메시지는 방 담당이 적은 것 그대로다.
    const roomMessages = [...extra, ...own].sort((a, b) => a.createdAt - b.createdAt)
    const { unread, last: _last, title: _title, avatar: _avatar, ...rest } = seed
    const room: ChatRoom = {
      ...rest,
      ...roomFace(seed, friendsById),
      unreadCount: state === 'video' ? (VIDEO_UNREAD[seed.id] ?? unread) : unread,
    }
    const lastMessage = roomMessages.at(-1)
    if (lastMessage) {
      room.last = toLastMessage(lastMessage)
      room.lastMessageAt = lastMessage.createdAt
    }
    rooms.push(room)
    messages.push(...roomMessages)
  }
  const posts: Post[] = [...POSTS, ...PROFILE_POSTS].map(({ at, ...post }) => ({ ...post, createdAt: stamp(now, at) }))
  const recentSearches: RecentSearch[] = RECENT_SEARCHES.map(({ at, ...entry }) => ({ ...entry, searchedAt: stamp(now, at) }))
  return { me: ME, friends, rooms, messages, posts, recentSearches }
}
