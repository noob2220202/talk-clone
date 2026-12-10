/**
 * [담당: data] 더미 파일들이 함께 쓰는 꼴. 내용(이름·문장)은 담당 묶음별 파일에 있다(docs/api/data.md "더미 파일 담당").
 * 시각은 모두 "심는 날 기준 며칠 전, 몇 시"(when.ts 의 When)로 적는다. 심을 때 seed/index.ts 가 타임스탬프로 바꾼다.
 */
import type { AvatarSpec } from '@/data/avatar'
import type { When } from '@/data/seed/when'
import type { ChatRoom, MessageKind, PostKind, PostPhoto, Reaction, ReplyQuote } from '@/data/types'

/** 고정 친구 하나. 친구가 된 시각(addedAt)은 seed/index.ts 가 붙인다(고정 친구는 오래전에 친구가 된 것으로 둔다) */
export interface FriendSeed {
  id: string
  name: string
  avatar: AvatarSpec
  statusMessage?: string
  /** 숫자만. "연락처로 추가"에서 찾는다 */
  phone?: string
  /** 오늘이 생일(심는 날의 'MM-DD' 가 들어간다) */
  birthdayToday?: boolean
  /** 프로필을 바꾼 때. 있으면 "업데이트 프로필"에 나온다 */
  profileUpdated?: When
}

/**
 * 채팅방 하나.
 * - 1:1 방(friendId)은 title·avatar 를 비워 두면 그 친구의 이름·그림을 쓴다(친구 이름을 고치면 방 이름도 따라간다).
 * - 마지막 한 줄만 적으면 되는 방은 last 를 적는다. 대화 전체가 필요한 방은 seed/room.ts 에 적는다.
 */
export interface RoomSeed extends Omit<ChatRoom, 'title' | 'avatar' | 'unreadCount' | 'last' | 'lastMessageAt'> {
  title?: string
  avatar?: AvatarSpec
  /** 안 읽은 수(스크린샷 상태) */
  unread: number
  last?: {
    at: When
    text?: string
    kind?: MessageKind
    emoticon?: string
    /** 단체방에서 마지막 말을 한 사람(1:1·채널은 상대·채널 자신) */
    from?: { name: string; avatar: AvatarSpec }
  }
}

/** 친구가 아닌 사람(단체방 참여자 등) */
export interface Speaker {
  id: string
  name: string
  avatar: AvatarSpec
}

/**
 * 메시지 하나.
 * from: 'me' 나 · 'them' 1:1 상대(채널이면 방 자신) · Speaker 그 밖의 사람
 * 같은 방의 메시지는 시각 순으로 놓인다. 같은 시각이면 적은 순서가 곧 보이는 순서다.
 */
export interface MessageSeed {
  from: 'me' | 'them' | Speaker
  at: When
  kind?: MessageKind
  text?: string
  emoticon?: string
  image?: { width: number; height: number }
  reactions?: Reaction[]
  replyTo?: ReplyQuote
}

/** 소식 게시물 하나 */
export interface PostSeed {
  id: string
  authorId: string
  kind: PostKind
  at: When
  photos: PostPhoto[]
  text?: string
  likeCount: number
  commentCount: number
}

/** 최근 검색어 하나 */
export interface RecentSearchSeed {
  id: string
  query: string
  at: When
}
