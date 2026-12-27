/**
 * 데이터 자료형. 기준 화면에 보이는 값만 담는다. 화면 담당이 값을 더할 수 있게 대부분 선택 필드로 둔다.
 * 시각은 모두 밀리초 타임스탬프(Date.now() 와 같은 단위)다.
 */
import type { AvatarSpec } from '@/data/avatar'

/** "나"의 id. 메시지의 senderId 가 이 값이면 내가 보낸 것이다. */
export const ME_ID = 'me'

/** 앱 안내 문구("…님이 들어왔습니다")의 보낸 사람 id. 예시 데이터·쓰기 함수·읽음 숫자·사람 고르기가 모두 이 값을 본다 */
export const SYSTEM_SENDER_ID = 'system'

/** 나 (friends.jpg 상단바, friend-add-qr.jpg 의 QR 카드, 스크린샷 3 #32 설정 화면의 내 정보 줄·카카오계정 줄) */
export interface Me {
  id: typeof ME_ID
  name: string
  /** QR 카드의 이름 아래 아이디 */
  talkId: string
  avatar: AvatarSpec
  statusMessage?: string
  /** 프로필 배경 그림('img:<id>' 또는 자산 경로). 없으면 기본 배경(회색) — video3 k017·k092 */
  background?: string
  /**
   * 설정 화면의 내 이름 아래 전화번호(#32). 화면에 보이는 그대로의 글이다(예시 계정은 기준과 같은 꼴의 가짜 '+82 10-0000-0000').
   * 빈 글('')이면 그 자리 글자만 비운다(빈 계정). 칸이 없으면(이 칸이 생기기 전에 저장된 나) 설정 화면이 옛 화면 내용 값을 쓴다
   * (screens/settings/account.ts)
   */
  phone?: string
  /** 설정 화면 카카오계정 줄 아래 작은 글자(#32). phone 과 같은 규칙. 예시 계정은 example.com 주소 */
  email?: string
}

/** 친구 (friends.jpg, video1 t010~t018 친구 목록) */
export interface Friend {
  id: string
  name: string
  /** 이름 아래 한 줄. 없는 친구가 많다 */
  statusMessage?: string
  avatar: AvatarSpec
  /** 친구가 된 시각. 정렬 칩 "친구추가순"에 쓴다 */
  addedAt: number
  /** 생일 'MM-DD'. 오늘이면 "생일인 친구"에 나온다 */
  birthday?: string
  /** 프로필을 바꾼 시각. 있으면 "업데이트 프로필"에 나온다(빨간 점) */
  profileUpdatedAt?: number
  /** 전화번호(숫자만). "연락처로 추가"에서 찾을 때 쓴다(video1 t066). 가짜 번호다 */
  phone?: string
  /** 프로필 배경 그림('img:<id>' 또는 자산 경로). 없으면 기본 배경 — video3 k028(기본)·k092(그림) */
  background?: string
  /**
   * 숨김·차단(영상 4 — 2026-12-15 친구 길게 누름 메뉴, 설정 → 친구 → 숨긴/차단 친구 관리). 없으면 보통 친구.
   *  - 'hidden'      친구 숨기기: 친구 목록·소식에서 빠진다("이제 친구 목록과 소식에서 이 친구를 숨길게요.")
   *  - 'postsHidden' 게시물 숨기기: 친구 목록에는 남고 소식에서만 빠진다(숨긴 친구 관리에 "게시물 숨김"으로 나온다)
   *  - 'blocked'     차단: 친구 목록에서 빠진다("친구를 차단하면 메시지를 받을 수 없으며, 친구 목록에서 삭제돼요.")
   */
  status?: FriendStatus
  /** 차단할 때 "메시지 차단, 프로필 비공개" 를 골랐으면 true(status 가 'blocked' 일 때만 뜻이 있다) */
  blockProfile?: boolean
}

/** 친구의 숨김·차단 상태(Friend.status) */
export type FriendStatus = 'hidden' | 'postsHidden' | 'blocked'

/** 친구 목록(친구 탭)에 나오는 친구인가: 숨기거나 차단한 친구는 빠진다 */
export function isListedFriend(f: Pick<Friend, 'status'>): boolean {
  return f.status !== 'hidden' && f.status !== 'blocked'
}

/**
 * 채팅방 종류
 * - direct   : 1:1
 * - group    : 여럿(제목 옆 인원 수, 아바타 2x2)
 * - team     : 팀채팅(제목 앞 깃발 아이콘. "새로운 채팅" 시트의 팀채팅 아이콘과 같은 모양 — video1 t074, t104)
 * - channel  : 기업·서비스 채널(광고 등)
 * 알림톡·오픈채팅은 만들지 않는다(사용자 결정, 2026-12-09 — docs/agents/COMMON.md, docs/FEATURES.md).
 */
export type RoomKind = 'direct' | 'group' | 'team' | 'channel'

/** 메시지 종류. 목록 미리보기 문구는 data/preview.ts */
export type MessageKind = 'text' | 'emoticon' | 'image' | 'system'

/** 공감 하나. kind 는 아이콘 이름(기준에서 본 것: 'heart' 빨간 하트, 'laugh' 웃는 얼굴 — video2 t010, t022) */
export interface Reaction {
  kind: string
  count: number
}

/** 답장할 때 말풍선 위에 붙는 인용(video2 t009 "…에게 답장") */
export interface ReplyQuote {
  senderName: string
  text: string
}

export interface Message {
  /** 자동 증가 번호. 같은 방 안에서 순서를 정하는 데도 쓴다 */
  id?: number
  roomId: string
  /** ME_ID, 친구 id, 또는 친구가 아닌 사람·채널을 가리키는 아무 문자열 */
  senderId: string
  /** 내가 아닌 사람의 표시 이름과 그림. 말풍선 위 이름·프로필에 그대로 쓴다 */
  senderName?: string
  senderAvatar?: AvatarSpec
  kind: MessageKind
  /** text: 본문(여러 줄 가능). system: 안내 문구 */
  text?: string
  /** emoticon: 이모티콘 그림 이름. 그림(자산)과의 연결은 채팅방 담당이 정한다 */
  emoticon?: string
  /**
   * image: 사진 크기(비율용)와 실제 그림.
   * src 는 사용자가 고른 사진의 참조('img:<id>', data/images.ts) 또는 자산 경로다. 없으면 지금처럼 자리만 그린다(예시 데이터 —
   * 기준의 사진은 개인정보라 옮기지 않는다).
   */
  image?: { width: number; height: number; src?: string }
  /**
   * image 의 "사진 묶어보내기"(여러 장을 한 말풍선 격자로). 2장 이상일 때만 둔다. 있으면 image 대신 이것을 그린다(PhotoBundleView).
   * 한 장씩 모양은 image 와 같다.
   */
  images?: { width: number; height: number; src?: string }[]
  reactions?: Reaction[]
  replyTo?: ReplyQuote
  createdAt: number
  /**
   * 직접 정한 읽음 숫자(말풍선 옆 노란 숫자). 없으면 자동 규칙(data/readCount.ts 의 unreadCountOf)을 쓴다.
   * 예시 데이터는 기준 화면처럼 "모두 읽음"이라 0 이 들어 있다(docs/EDITING.md 1절 "읽음 숫자").
   */
  unreadOverride?: number
}

/** 채팅 목록 한 줄에 필요한 마지막 메시지 요약(방에 같이 저장해 목록을 빨리 그린다) */
export interface LastMessage {
  kind: MessageKind
  text?: string
  emoticon?: string
  /** 묶어 보낸 사진 수(2 이상일 때만) — 미리보기 "사진 N장을 보냈습니다." */
  count?: number
  senderId: string
  createdAt: number
}

/** 자동 응답 설정(기준에 없는 편의 기능. data/bot.ts) */
export interface BotSettings {
  enabled: boolean
  /** 답이 오기까지(ms). 기본 1500 */
  delayMs?: number
  /** 돌아가며 쓰는 답. 없으면 기본 문장 */
  replies?: string[]
}

/** 방의 참여자 한 명(나는 넣지 않는다). 친구면 id 가 친구 id 다. 친구가 아닌 사람은 아무 id(메시지의 senderId 와 같은 값) */
export interface RoomMember {
  id: string
  name: string
  avatar: AvatarSpec
}

export interface ChatRoom {
  id: string
  kind: RoomKind
  /** 목록·상단바 제목. 1:1 방은 친구 이름과 같다 */
  title: string
  avatar: AvatarSpec
  /** 1:1 방의 상대 */
  friendId?: string
  /** 제목 옆 숫자(단체방). 1:1 에는 없다 */
  memberCount?: number
  /** 알림 끔(제목 옆 종 아이콘에 빗금, video1 t074) */
  muted?: boolean
  /** 안 읽은 수(빨간 배지) */
  unreadCount: number
  last?: LastMessage
  /** last.createdAt 과 같다. 색인(정렬)용. 메시지가 없는 방에는 없다 */
  lastMessageAt?: number
  bot?: BotSettings
  /**
   * 참여자 목록(나 제외). 편집 모드에서 "보낼 사람"을 고르고 단톡방의 읽음 숫자를 셀 때 쓴다.
   * 없으면(예시 데이터) 1:1 은 friendId 의 친구, 단톡방은 메시지의 senderName/senderAvatar 로 나타낸다.
   */
  members?: RoomMember[]
}

/**
 * 소식 게시물의 종류(video1 t006·t022·t023, docs/spec/feed.md)
 * - profileUpdate : 프로필을 바꿔서 생긴 글. 머리 부제가 "3일 전 · 프로필 업데이트", 버튼은 좋아요·댓글만
 * - post          : 직접 올린 글. 버튼은 좋아요·댓글·공유·저장
 */
export type PostKind = 'profileUpdate' | 'post'

/**
 * 게시물 사진 한 장. 예시 데이터는 사진 자체가 개인정보라 옮기지 않고 크기(비율)만 둔다. 화면은 이 비율로 자리를 그린다.
 * src: 사용자가 고른 사진('img:<id>', data/images.ts) 또는 자산 경로. 없으면 자리만 그린다.
 */
export interface PostPhoto {
  width: number
  height: number
  src?: string
}

/** 소식 게시물(사람이 만든 내용). 광고 게시물은 소식 화면의 고정 내용이라 여기 없다(screens/feed/content.ts) */
export interface Post {
  id: string
  /** 쓴 사람: 친구 id. 내 글이면 ME_ID */
  authorId: string
  kind: PostKind
  createdAt: number
  /** 0장이면 글만, 2장 이상이면 가로로 이어진 여러 장 */
  photos: PostPhoto[]
  /** 본문. 줄바꿈(\n) 가능. 없을 수 있다(프로필 업데이트 글) */
  text?: string
  /** 하트 옆 숫자 */
  likeCount: number
  /** 말풍선 옆 숫자 */
  commentCount: number
}

/** 화면에 그릴 게시물: 저장된 게시물 + 쓴 사람의 지금 이름·그림(useFeedPosts 가 붙인다) */
export interface FeedPost extends Post {
  authorName: string
  authorAvatar: AvatarSpec
}

/** 최근 검색어 하나(video1 t089 "최근 검색" 칩) */
export interface RecentSearch {
  id: string
  query: string
  /** 검색한 시각. 최근 것부터 보인다 */
  searchedAt: number
}
