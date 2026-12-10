/**
 * [담당: feed] 소식 게시물과 그 쓴 사람(docs/spec/feed.md 4절, video1 t006·t022·t023).
 * 이름·본문은 새로 지은 것이고, 시각·사진 비율·좋아요·댓글 수는 기준과 같다.
 * 게시물 1·2 의 쓴 사람(민지)은 친구 탭 업데이트 프로필 1번과 같은 친구다(seed/friends.ts, FRIEND_ID.updatedFirst).
 * 광고 게시물은 소식 화면의 고정 내용이다(screens/feed/content.ts).
 * 고치는 법: 이 파일만 고친다(docs/api/data.md "더미 파일 담당"). SEED_VERSION 은 data 가 올리므로 바꾼 것을 data 에 알린다.
 */
import { photo } from '@/data/seed/avatars'
import { FRIEND_ID } from '@/data/seed/ids'
import type { FriendSeed, PostSeed } from '@/data/seed/shapes'
import { when } from '@/data/seed/when'
import type { PostPhoto } from '@/data/types'

/** 1:1 사진(게시물 1·2, 화면 660x660) */
const SQUARE: PostPhoto = { width: 1080, height: 1080 }
/** 4:5 사진(게시물 3·4, 화면 660x825) */
const PORTRAIT: PostPhoto = { width: 1080, height: 1350 }

/** 게시물 3·4·5 의 쓴 사람. 이름은 기준과 무관한 별명이다(마지막 개인정보 점검 2026-12-10 에서 다시 지음). */
export const FEED_FRIENDS: FriendSeed[] = [{ id: FRIEND_ID.feedAuthor, name: '햇살가득한오후', avatar: photo(150) }]

/** 최근 것부터. 캡처 시각(2026-12-09 19:08)에서 "3일 전", "11월 27일", "11월 24일"이 나온다 */
export const POSTS: PostSeed[] = [
  {
    id: 'post-1', authorId: FRIEND_ID.updatedFirst, kind: 'profileUpdate', at: when(3, '21:40'),
    photos: [SQUARE], likeCount: 2, commentCount: 0,
  },
  {
    id: 'post-2', authorId: FRIEND_ID.updatedFirst, kind: 'profileUpdate', at: when(3, '21:38'),
    photos: [SQUARE], likeCount: 1, commentCount: 0,
  },
  {
    id: 'post-3', authorId: FRIEND_ID.feedAuthor, kind: 'post', at: when(12, '18:20'),
    photos: [PORTRAIT], text: '주말 자전거 나들이🚲\n날씨가 좋아서 강변을 따라 한참 달리고 왔어요.', likeCount: 18, commentCount: 0,
  },
  // 본문은 기준처럼 한 줄이어야 한다(잉크 폭 약 654). 명세 문장은 앱 글꼴 fs-27 에서 700.5 라 본문 폭 660 을 넘어
  // 두 줄이 되므로 "새로 산" 을 "새" 로 줄였다(644.1, docs/requests/feed.md 1번)
  {
    id: 'post-4', authorId: FRIEND_ID.feedAuthor, kind: 'post', at: when(15, '12:05'),
    photos: [PORTRAIT], text: '새 화분에 꽃이 피었어요🌷 매일 물 주는 재미가 쏠쏠해요!', likeCount: 12, commentCount: 1,
  },
  // 사진 여러 장(가로로 이어짐). 장 수·좋아요·댓글 수는 영상에 없다(미확인) → 소식 화면이 먼저 쓰던 임시 값(3장, 7, 0)
  {
    id: 'post-5', authorId: FRIEND_ID.feedAuthor, kind: 'post', at: when(15, '11:50'),
    photos: [PORTRAIT, PORTRAIT, PORTRAIT], likeCount: 7, commentCount: 0,
  },
]
