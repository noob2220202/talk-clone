/**
 * [담당: data] 친구 프로필 길(video3 k090~k103)을 예시 데이터로 걸을 수 있게 하는 더미.
 * 길: 채팅 목록 → 1:1 방 → 상대 프사 → 배경·게시물 있는 친구 프로필(k092) → 위로 밀어 머리줄 접힘(k094) → 게시물 모아 보기(k095~k097) → 프로필 사진 크게(k100).
 * - 상대는 소식 쓴 사람(`friend-feed-author`). 그림이 자리 표시 사진(photo)이라 사진 크게가 열린다(기본 그림이면 열리지 않음 — docs/spec/profile.md).
 * - 1:1 방은 가장 오래된 대화(40일 전)로 둬 채팅 목록 맨 아래에 온다 — 기준을 따라 맞춘 위쪽 줄들(채팅 검사)이 움직이지 않게.
 * - 배경은 개인 사진이 아닌 한 색 자리(avatars.ts `backgroundPlaceholder`). 흰 이름·상태 메시지가 위에 얹혀 #767676 이다.
 * - 게시물은 소식의 3개(seed/feed.ts)에 13개를 더해 16개 = 6줄: 손으로 밀어 머리줄이 접히는 가장 적은 수(docs/spec/profile.md 2.1).
 *   소식 글(15일 전 11:50)보다 오래된 16~28일 전이라 소식 화면 맨 끝에 붙는다(소식 검사의 스크롤 자리 안쪽은 그대로).
 * 대화·이름은 새로 지은 더미다(기준의 대화를 옮기지 않음). 검색어 "남"이 들어가지 않게 했다(검색 검사의 결과 수).
 * 고치는 법: 이 파일만 고친다. SEED_VERSION 은 data 가 올린다(seed/index.ts).
 */
import { backgroundPlaceholder } from '@/data/seed/avatars'
import { FRIEND_ID, ROOM_ID } from '@/data/seed/ids'
import type { MessageSeed, PostSeed, RoomSeed } from '@/data/seed/shapes'
import { when } from '@/data/seed/when'
import type { Friend, PostPhoto } from '@/data/types'

/** 다른 묶음 파일에 있는 친구에게 덧붙이는 칸(buildFriends 가 합친다). 소식 쓴 사람의 친구 칸은 seed/feed.ts 에 있다 */
export const PROFILE_FRIEND_EXTRAS: Readonly<Record<string, Pick<Friend, 'background'>>> = {
  [FRIEND_ID.feedAuthor]: { background: backgroundPlaceholder() },
}

/** 프로필 길의 1:1 방(상대 = 소식 쓴 사람). 이름·그림은 친구의 것을 쓴다 */
export const PROFILE_ROOM: RoomSeed = { id: ROOM_ID.profile, kind: 'direct', friendId: FRIEND_ID.feedAuthor, unread: 0 }

export const PROFILE_ROOM_MESSAGES: Readonly<Record<string, MessageSeed[]>> = {
  [ROOM_ID.profile]: [
    { from: 'them', at: when(40, '20:05'), text: '새 사진 올렸어요' },
    { from: 'me', at: when(40, '20:10'), text: '사진 잘 봤어요' },
    { from: 'them', at: when(40, '20:12'), text: '고마워요! 또 올릴게요' },
  ],
}

/** 세로 사진 자리(크기는 비율용 — 사진이 개인정보라 그림은 없다) */
const TALL: PostPhoto = { width: 1080, height: 1440 }

/** 소식 쓴 사람의 게시물 13개(최근 것부터). 16~28일 전 하루 간격 */
export const PROFILE_POSTS: PostSeed[] = Array.from({ length: 13 }, (_, i) => ({
  id: `post-profile-${String(i + 1).padStart(2, '0')}`,
  authorId: FRIEND_ID.feedAuthor,
  kind: 'post' as const,
  at: when(16 + i, '10:00'),
  photos: [TALL],
  likeCount: 0,
  commentCount: 0,
}))
