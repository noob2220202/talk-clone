# 데이터 층 사용법 (`app/src/data/`, `app/src/lib/hangul.ts`, `app/src/lib/time.ts`)

서버는 없다. 브라우저 저장소(IndexedDB, Dexie 4)에 더미 데이터를 심어 두고, 화면은 **훅으로 읽고 함수로 쓴다**.
쓰고 나면 훅이 알아서 다시 읽으므로 화면이 따로 새로 고칠 필요가 없다.

> 2차(2026-12-09)에 바뀐 것: 알림톡·오픈채팅을 뺐다(방 종류 `alimtalk`·`open`, 방 `alimtalk`·`open-1`·`open-2`, 필드 `verified`·`closed`·`commentCount`).
> 소식 게시물(`Post`, `FeedPost`, `useFeedPosts`)·최근 검색어(`RecentSearch`, `useRecentSearches`)·`formatPostTime`·`SearchResults.messageRooms`·
> `getUnreadTotalSnapshot`·개발용 `window.__talkDb` 를 더했다. 더미를 명세 4절 값으로 바꾸고 담당 묶음별 파일로 나눴다(`SEED_VERSION` 2).
>
> 편집 단계(2026-12-10, edit-data)에 더한 것: 시계(`@/lib/clock`, `Date.now()` 대신 `now()`), 편집 쓰기 함수(`@/data/edit`), 화면 내용 덮어쓰기(`@/data/content`)·사진(`@/data/images`)·
> 읽음 숫자 규칙(`@/data/readCount`)·백업(`@/data/backup`), 처음 열 때 규칙(배포 빌드 = 빈 계정, 개발 서버 = 예시 데이터), 개발용 `window.__talkEdit`.
> 쓰는 법은 맨 끝 E1~E10절. 있던 이름·뜻은 바꾸지 않았다.

## 1. 파일

| 파일 | 하는 일 |
|---|---|
| `data/types.ts` | 자료형(`Me`, `Friend`, `ChatRoom`, `Message`, `Post`, `FeedPost`, `RecentSearch` …)과 `ME_ID` |
| `data/db.ts` | Dexie 저장소: 표와 색인. 개발 모드의 `window.__talkDb` |
| `data/hooks.ts` | 읽기 훅 |
| `data/actions.ts` | 쓰기 함수 |
| `data/search.ts` | 통합 검색용 찾기(`searchAll`, `useSearch`) |
| `data/preview.ts` | 채팅 목록 미리보기 문구(`previewText`) |
| `data/bot.ts` | 자동 응답(기본 꺼짐) |
| `data/append.ts` | 메시지 넣기 + 방 요약 고치기(actions·bot 의 바닥 함수. 화면은 직접 쓰지 않는다) |
| `data/seeding.ts` | 더미 심기(`seedIfNeeded`). `force` 없는 `seedIfNeeded` 는 사용자 데이터·빈 계정을 건드리지 않는다 |
| `data/bootstrap.ts` | `prepareData()` — main.tsx 가 첫 화면 전에 기다린다. `getUnreadTotalSnapshot()` |
| `data/unreadTotal.ts` | `sumUnread()` — 채팅 배지 자동 값(모든 방의 안 읽은 수 합). `useUnreadTotal`(실시간)과 `prepareData`(첫 그림 스냅숏)가 함께 불러 규칙이 하나다 |
| `data/seed/*` | 더미 데이터(5절, 맨 끝 "더미 파일 담당") |
| `lib/time.ts` | 시각 표기 |
| `lib/hangul.ts` | 초성, 색인 글자, 이름 정렬, 초성 검색 |
| `lib/clock.ts` | 시계: 앱 전체의 '지금'(E1) |
| `data/edit/*` | 편집 쓰기 함수 `@/data/edit`(E2). `index.ts` 가 모아 내보내고 `window.__talkEdit` 를 연다(E8) |
| `data/content.ts` | 화면 내용 덮어쓰기 `useContent`(E3) |
| `data/images.ts` | 사진 `putImage`·`useImageSrc`(E4) |
| `data/readCount.ts` | 읽음 숫자 자동 규칙(E5) |
| `data/settings.ts` | 설정 표: 데이터 종류(`dataset`)·시계 상태 저장 |
| `data/account.ts` | 예시 데이터 불러오기·모두 지우기(빈 계정) |
| `data/backup.ts` | 백업 내보내기·가져오기(E7) |
| `data/roomSummary.ts` | 방의 마지막 메시지(`last`·`lastMessageAt`)를 메시지에서 다시 계산 |
| `data/newId.ts` | 새 id(`friend-…`, `room-…` …) |

## 2. 자료형 (`@/data/types`)

시각은 모두 밀리초 타임스탬프. `AvatarSpec` 은 `@/data/avatar`(ui 담당).

### Me
| 필드 | 형 | 뜻 · 근거 |
|---|---|---|
| `id` | `'me'` | `ME_ID` |
| `name` | string | `홍길동` |
| `talkId` | string | QR 카드의 아이디(friend-add-qr.jpg). 더미 `gildong` |
| `avatar` | AvatarSpec | 민트 기본 프로필(friends.jpg 상단바) |
| `statusMessage?` | string | 없음 |
| `background?` | string | 프로필 배경 그림 주소. 없음 |
| `phone?` | string | 설정 화면 내 이름 아래 전화번호(스크린샷 3 #32). 화면에 보이는 그대로의 글. 예시 계정 `'+82 10-0000-0000'`(기준의 꼴을 0 으로 채운 가짜), 빈 계정 `''`. 칸이 없으면(이 칸이 생기기 전 저장소) 설정 화면이 옛 화면 내용 값을 쓴다(docs/api/settings.md 2절). 2026-12-11 후속에 더함 |
| `email?` | string | 설정 화면 카카오계정 줄 아래 작은 글자(#32). 예시 계정 `'gildong.hong@example.com'`, 빈 계정 `''`. 규칙은 `phone?` 과 같음 |

### Friend
| 필드 | 형 | 뜻 · 근거 |
|---|---|---|
| `id` | string | |
| `name` | string | |
| `statusMessage?` | string | 이름 아래 한 줄(video1 t010~t018) |
| `avatar` | AvatarSpec | 사진 자리는 `placeholder`, 기본 프로필은 `default` + tone `'mint' \| 'blue' \| 'purple'` |
| `addedAt` | number | 친구가 된 시각. 정렬 칩 "친구추가순" |
| `birthday?` | `'MM-DD'` | 오늘이면 "생일인 친구" |
| `profileUpdatedAt?` | number | 있으면 "업데이트 프로필" |
| `phone?` | string(숫자만) | "연락처로 추가"에서 찾기(video1 t046·t066). 가짜 번호 |

### ChatRoom
| 필드 | 형 | 뜻 · 근거 |
|---|---|---|
| `id` | string | 4절 |
| `kind` | `'direct' \| 'group' \| 'team' \| 'channel'` | team = 제목 앞 깃발(팀채팅, video1 t074·t104). 알림톡·오픈채팅은 없다 |
| `title` | string | 1:1 은 친구 이름(더미는 친구에게서 가져온다) |
| `avatar` | AvatarSpec | 단체방은 `group`(2x2). 채널은 로고 그림 `{ kind: 'image', src: '/assets/chats/logo-….png' }` |
| `friendId?` | string | 1:1 상대 |
| `memberCount?` | number | 제목 옆 숫자(24, 15, 18) |
| `muted?` | boolean | 알림 끔(종에 빗금, video1 t074) |
| `unreadCount` | number | 빨간 배지 |
| `last?` | LastMessage | 마지막 메시지 요약 `{ kind, text?, emoticon?, senderId, createdAt }` |
| `lastMessageAt?` | number | 정렬용. 대화가 없는 방에는 없다 |
| `bot?` | `{ enabled, delayMs?, replies? }` | 자동 응답(6절) |
| `members?` | `RoomMember[]` = `{ id, name, avatar }[]` | 참여자(나 빼고). 친구면 id = 친구 id. 예시 데이터에는 없다(편집에서 만든 방에 생긴다). 읽음 숫자(E5)·보낼 사람 고르기에 쓴다 |

### Message
| 필드 | 형 | 뜻 · 근거 |
|---|---|---|
| `id?` | number | 자동 증가. 같은 시각이면 이 순서 |
| `roomId` | string | |
| `senderId` | string | `'me'`(ME_ID) · 친구 id · 그 밖(`'system'` = 앱 안내 문구, 채널은 방 id) |
| `senderName?`, `senderAvatar?` | | 내가 아닌 사람의 표시 이름·그림. 말풍선에 그대로 쓴다 |
| `kind` | `'text' \| 'emoticon' \| 'image' \| 'system'` | |
| `text?` | string | 여러 줄 가능. 긴 글의 "전체보기"를 언제 붙일지는 채팅방 화면이 정한다 |
| `emoticon?` | string | 이모티콘 그림 이름(`'sticker-1'`, `'big-emoji-1'`). 자산 연결은 채팅방 담당 |
| `image?` | `{ width, height, src? }` | 사진 비율. 예시 데이터는 사진 자체가 개인정보라 자리만. `src` 는 편집에서 넣은 사진(`'img:<id>'`, E4) 또는 자산 경로. 없으면 자리만 그린다 |
| `unreadOverride?` | number | 직접 정한 읽음 숫자. 없으면 자동 규칙(E5). 예시 데이터는 모두 0 |
| `reactions?` | `{ kind, count }[]` | 공감. 본 것: `'heart'`(video2 t010), `'laugh'`(t022). "내가 공감했는지"는 두지 않는다(12절) |
| `replyTo?` | `{ senderName, text }` | 답장 인용(video2 t009) |
| `createdAt` | number | |

### Post (소식 게시물) · FeedPost
| 필드 | 형 | 뜻 · 근거 |
|---|---|---|
| `id` | string | `post-1` … |
| `authorId` | string | 쓴 사람: 친구 id. 내 글이면 `ME_ID` |
| `kind` | `'profileUpdate' \| 'post'` | `profileUpdate`: 부제 "3일 전 · 프로필 업데이트", 버튼 좋아요·댓글(t006) / `post`: 좋아요·댓글·공유·저장(t022·t023) |
| `createdAt` | number | 머리의 시각(`formatPostTime`) |
| `photos` | `{ width, height, src? }[]` | 사진 비율(1:1 = 1080x1080, 4:5 = 1080x1350). 0장이면 글만, 2장 이상이면 가로로 이어진 여러 장. `src` 는 편집에서 넣은 사진(`'img:<id>'`), 없으면 자리만 |
| `text?` | string | 본문(줄바꿈 가능) |
| `likeCount` | number | 하트 옆 숫자 |
| `commentCount` | number | 말풍선 옆 숫자 |

`FeedPost` = `Post` + `authorName: string` + `authorAvatar: AvatarSpec` — `useFeedPosts()` 가 쓴 사람의 **지금** 이름·그림을 붙여 준다
(친구 이름을 고치면 게시물 머리의 이름도 따라간다). 소식 화면(`screens/feed/FeedPanel.tsx`)이 이 훅을 쓴다.
광고 게시물은 소식 화면의 고정 내용(`screens/feed/content.ts`)이라 여기 없다.

### RecentSearch (최근 검색어)
| 필드 | 형 | 뜻 · 근거 |
|---|---|---|
| `id` | string | |
| `query` | string | 칩 글자(video1 t089 "최근 검색") |
| `searchedAt` | number | 최근 것부터 보인다 |

## 3. 읽기 훅 (`@/data/hooks`) · 쓰기 함수 (`@/data/actions`)

| 훅 | 돌려주는 것 |
|---|---|
| `useMe()` | `Me \| undefined` |
| `useFriends()` | 친구 전체, 가나다순(`compareNames`) |
| `useFriendCount()` | 친구 수(1496) |
| `useFriend(id)` | 한 명 |
| `useUpdatedFriends()` | 업데이트 프로필, 최근 순(13) |
| `useBirthdayFriends()` | 오늘 생일, 이름 순(5). '오늘'은 시계에서 온다(날짜가 바뀔 때만 다시 그린다) |
| `useRooms()` | 채팅 탭 목록: 최근 순. **대화 없는 방은 빠진다** |
| `useUnreadRooms()` | "안읽음" 필터 |
| `useUnreadTotal()` | 채팅 탭 배지 숫자(124) = 모든 방의 안 읽은 수 합. 지금 탭 배지(24)·더보기 빨간 점은 세지 않는다(화면 틀의 기본값) |
| `useRoom(id)` | 방 하나. 읽는 중이거나 없는 방이면 `undefined` |
| `useRoomOrNull(id)` | 방 하나. **읽는 중 `undefined`, 없는 방 `null`** — 주소로 없는 방에 들어왔을 때 목록으로 돌려보내는 데 쓴다(room 요청 1번) |
| `useMessages(roomId)` | 방의 메시지, 오래된 것부터 |
| `useFeedPosts()` | `FeedPost[]` 소식 게시물, 최근 것부터(5). 쓴 사람이 저장소에 없는 게시물은 빠진다 |
| `usePostsByAuthor(authorId)` | `Post[] \| undefined` 한 사람(친구 id 또는 `ME_ID`)이 쓴 게시물, 최근 것부터(같은 시각이면 id 순 — `sortPostsNewestFirst`). **읽는 중 `undefined`**, authorId 가 없으면 빈 배열. 프로필 게시물 칸이 쓴다(2026-12-11, video3-profile 요청 2) |
| `useRecentSearches()` | `RecentSearch[]` 최근 것부터(4) |
| `useStartedFromSample()` | `boolean \| undefined` 예시 데이터에서 시작한 계정인가(meta `seed` 가 있음 — 예시를 고쳐 사용자 데이터가 되어도 true, 빈 계정이면 false). 읽는 중 `undefined`. 지금 탭·오픈채팅방의 예시 내용을 보일지 정한다(2026-12-11, video3-now 요청 1) |
| `useSearch(query)` (`@/data/search`) | `{ rooms, friends, messages, messageRooms }` (아래) |

목록 훅은 처음 읽기 전 빈 배열, 값 하나짜리 훅은 `undefined` 를 준다.

**검색 결과**(`searchAll(query)` / `useSearch(query)`): 맞추는 규칙은 `matchesQuery`(부분 일치 + 초성).
- `rooms`: 제목 **또는 마지막 메시지 본문**이 맞는 방, 채팅 목록 순서. 대화 없는 방은 빠진다.
- `friends`: 이름이 맞는 친구, 이름 순.
- `messages`: 본문이 맞는 글 메시지, 최근 것부터.
- `messageRooms`: `messages` 의 방(`roomId → ChatRoom`). 메시지 결과 줄의 방 이름·그림에 쓴다. 내 메시지는 `senderId === ME_ID`(이름·그림은 `useMe()`).

| 함수 | 하는 일 · 근거 |
|---|---|
| `sendMessage(roomId, text, { replyTo? })` | 내 글 추가 → 방의 `last`·`lastMessageAt` 갱신, `unreadCount` 0. 자동 응답이 켜진 방이면 답 예약. 시각은 시계(`now()`). 보낸 글은 사용자 데이터라 데이터 종류가 `'user'` 가 된다(E6). 편집 모드의 "고른 사람으로 보내기"는 `addMessage`(E2) |
| `markRoomRead(roomId)` | 안 읽은 수 0 (video2 t002→t004: 맨 위 방에 들어갔다 나오자 128 → 124) |
| `openDirectRoom(friendId)` | 그 친구와의 1:1 방 id. 없으면 빈 방을 만든다(연락처로 추가 → 1:1채팅, video1 t066~t070) |
| `findFriendByPhone(phone)` | 하이픈 무시(`normalizePhone`, `@/lib/phone` — 시트의 저장·중복 검사도 같은 함수). 없으면 `undefined`("입력하신 번호를 친구로 추가할 수 없습니다.") |
| `setRoomBot(roomId, settings)` (`@/data/bot`) | 자동 응답 켜고 끄기 |
| `previewText(last)` (`@/data/preview`) | 미리보기 문구. 이모티콘 → "이모티콘을 보냈습니다.", 사진 → "사진을 보냈습니다." |
| `getUnreadTotalSnapshot()` (`@/data/bootstrap`) | `prepareData()` 가 끝날 때 읽어 둔 안 읽은 수 합(`number \| undefined`). 탭 배지의 첫 그림용(chrome 요청 3절). 그 뒤 값은 `useUnreadTotal()` |

```tsx
import { useRooms, useMessages, useRoom, useFeedPosts } from '@/data/hooks'
import { sendMessage, markRoomRead } from '@/data/actions'
import { previewText } from '@/data/preview'
import { formatListTime, formatPostTime } from '@/lib/time'

function ChatList() {
  const rooms = useRooms()
  return rooms.map((r) => (
    <div key={r.id}>
      {r.title} {r.memberCount} · {r.last && previewText(r.last)} · {r.lastMessageAt && formatListTime(r.lastMessageAt)} · {r.unreadCount}
    </div>
  ))
}

function Feed() {
  const posts = useFeedPosts()
  return posts.map((p) => (
    <article key={p.id}>
      <Avatar spec={p.authorAvatar} /> {p.authorName} · {formatPostTime(p.createdAt)}
      {p.kind === 'profileUpdate' && ' · 프로필 업데이트'}
      {p.photos.map((ph, i) => <div key={i} style={{ aspectRatio: `${ph.width} / ${ph.height}` }} />)}
      {p.text} ♡{p.likeCount} 댓글 {p.commentCount}
    </article>
  ))
}
```

**여러 탭**: Dexie 4 는 저장소가 바뀌면 `BroadcastChannel` 로 같은 출처의 다른 탭에 알리고, 그 탭의 `useLiveQuery` 가 다시 읽는다
(근거: `app/node_modules/dexie/dist/dexie.mjs` 의 `new BroadcastChannel(STORAGE_MUTATED_DOM_EVENT_NAME)` 부분). 그래서 따로 만든 것은 없다.

## 4. 방 id (ARCHITECTURE 8절)

| id | 기준 | 더미 |
|---|---|---|
| `general` | video2 일반 채팅방(목록 5번 줄) | 1:1 `하늘`(파랑 기본 그림). 어제 오후 9:50~9:57 대화 21개(긴 글 + 전체보기, 하트 공감, 아주 긴 글, 답장 + 큰 이모지, 사진, 마지막 이모티콘 + 웃음 공감). 그 앞에 검색용 글 2개(12월 7일·12월 4일, 둘 다 상대 글) |
| `empty` | video1 t070 빈 1:1 방 | 1:1 `한유진`(파랑 기본 그림, 전화 `01000000002`). 메시지 0, 목록에 없음 |
| `library` | 채팅 목록 1번 줄(기준은 알림톡 방) | 같은 꼴의 일반 더미 채널 `새봄도서관`: 미리보기 1줄+…, 오늘 오후 2:03, 안 읽은 수 0(영상 상태 4). 줄의 testid `chats-row-library` |
| `direct-profile`(`ROOM_ID.profile`) | video3 k090~k103 친구 프로필 길(방 → 상대 프사 → 배경·게시물 있는 친구 프로필) | 1:1 `햇살가득한오후`(소식 쓴 사람, 자리 표시 사진 그림). 40일 전 대화 3개라 채팅 목록 맨 아래, 안 읽은 수 0. 상대에게 배경 자리(#767676 한 색)와 게시물 16개(소식 3 + 13). `seed/profile.ts`, 2026-12-11 후속 |

그 밖의 방 id 는 `data/seed/chats.ts` 에 있다(`direct-a`, `gift`, `kfc`, `wallet`, `group-club`, `direct-b`, `team-1`, … `iwinv`, `extra-1`~`extra-10`).
`alimtalk`·`open-1`·`open-2` 는 없다.

## 5. 더미 데이터

| 파일 | 내용 |
|---|---|
| `seed/index.ts` | `buildSeed(now, state)` — 순수 함수. 담당 파일들을 모아 저장소 모양으로 바꾸고 나머지 친구를 이름 생성기로 채운다. 메시지는 모두 `unreadOverride: 0`(기준 화면은 모두 읽힌 상태, E5). **`SEED_VERSION`**(지금 10) |
| `seed/ids.ts` | 여러 파일이 함께 가리키는 id(`ROOM_ID`, `FRIEND_ID`) |
| `seed/shapes.ts` | 더미의 꼴(`FriendSeed`, `RoomSeed`, `MessageSeed`, `PostSeed`, `RecentSearchSeed`) |
| `seed/friends.ts` | 친구 탭: 업데이트 13, 생일 5, 목록 맨 위 9줄, 'ㅇ' 칸 12줄, `FRIEND_COUNT` |
| `seed/chats.ts` | 채팅 목록의 방 36(기준 26줄 + 배지 맞춤 10)과 1:1 상대 7명, `VIDEO_UNREAD` |
| `seed/room.ts` | 일반 방의 어제 대화(`ROOM_MESSAGES`) |
| `seed/feed.ts` | 게시물 5와 쓴 사람 1명 |
| `seed/search.ts` | 검색 "남"용 친구 21명·메시지 3개, 최근 검색어 4 |
| `seed/friend-add.ts` | 번호로 찾는 친구 2명, 빈 방 |
| `seed/profile.ts` | 친구 프로필 길(video3 k090~k103): 소식 쓴 사람과의 1:1 방(대화 3개, 40일 전), 그 친구의 배경 자리, 게시물 13개(16~28일 전) |
| `seed/me.ts` | 나(`홍길동`, 설정 화면의 가짜 전화번호·example.com 이메일) |
| `seed/random.ts` | 씨앗 고정 난수(mulberry32), 이름·상태 메시지 생성기 |
| `seed/when.ts` | `when(며칠 전, 'HH:mm')` — 시각 적는 법 |
| `seed/avatars.ts` | `tone()`, `photo()`, `group()`, `backgroundPlaceholder()`(프로필 배경 자리, #767676 한 색 SVG data URL) |

맞춘 수량: 친구 1496(= 고정 70 + 생성 1426, video1 "친구 1496"), 업데이트 프로필 13, 오늘 생일 5(friends.jpg), 채팅 배지 124(chats.jpg) — 영상 상태로는 128,
게시물 5(6번째 이후는 영상에 없음) + 친구 프로필 길 13(소식 쓴 사람, 소식 5보다 오래되어 소식 끝에 붙음 — 소식 검사 자리 밖), 최근 검색어 4(t089).
채팅 목록은 36방 + 친구 프로필 길의 1:1 방 1(가장 오래되어 맨 아래, 안 읽은 수 0 — 배지 그대로).
채팅 목록 26줄의 종류·순서·시각 표기·안 읽은 수·미리보기 줄 수는 `data/seed.test.ts` 의 표와 같다.

**화면 담당이 자기 영역의 더미를 고치는 법**

1. 맨 끝 "더미 파일 담당" 표에서 자기 묶음의 파일만 고친다. 다른 묶음의 파일이 필요하면 그 담당(또는 data)에게 요청한다.
   - 마지막 한 줄만 필요한 방은 `chats.ts` 의 `last: { at: when(2, '22:10'), text: '…' }` 만 적으면 된다(안 읽은 수만큼 앞에 짧은 글이 자동으로 생긴다).
   - 1:1 방은 `title`·`avatar` 를 비워 두면 상대 친구의 이름·그림을 쓴다.
   - 대화가 필요하면 `room.ts` 의 `ROOM_MESSAGES[방 id]` 에 `{ from: 'me' | 'them' | { id, name, avatar }, at: when(…), kind?, text?, reactions?, replyTo? … }` 를 순서대로.
2. `SEED_VERSION`(`seed/index.ts`, data 담당)은 고치지 않는다. 바꾼 것을 `docs/requests/<담당>.md` 로 data 에 알리면 data 가 올린다.
   캡처(`tools/shot.mjs`, `tools/check.mjs`)와 테스트는 늘 빈 저장소에서 시작하므로 판 번호와 상관없이 바뀐 더미가 바로 보인다. 이미 심긴 브라우저에서 보려면 주소 뒤에 `?reseed`.
3. `npm --prefix app run test` — 수량·목록 구성·검색 "남"·친구 줄 순서 테스트가 깨지면 의도한 변경인지 보고 `data/seed.test.ts` 의 표도 같이 고치는 것을 data 담당에게 요청한다.
4. 이름·문장은 새로 짓는다(COMMON 1.2절). 글자 수·줄 수만 기준에 맞춘다.

**저장소 비우기(개발용)**: 주소 뒤에 `?reseed`(예 `http://127.0.0.1:5173/chats?reseed`), 또는 편집 메뉴의 "예시 데이터 불러오기"(`loadSampleData`, 확인을 거친다). (쓰는 곳이 없던 `resetData`·`useFriendsByAdded` 는 2026-12-10 privacy-data 가 지웠다.)

## 6. 자동 응답(기준에 없는 편의 기능)

내가 보낸 뒤 `delayMs`(기본 1500ms) 지나 상대가 `replies` 중 하나로 답한다. 답이 오면 그 방의 안 읽은 수가 1 늘어난다(방을 보고 있으면 화면이 `markRoomRead` 를 부른다).
**더미의 모든 방은 꺼져 있다**(영상 속 방의 모습을 바꾸지 않으려고). 켜는 법:

- 실행 중에: 코드에서 `setRoomBot('direct-a', { enabled: true })` 를 부른다(저장소에 남는다. 다시 심으면 꺼진다).
- 늘: `seed/chats.ts`(chats 담당)의 방에 `bot: { enabled: true, delayMs: 1000, replies: ['좋아요!'] }` 를 적는다(위 5절의 고치는 법대로).

## 7. 시각 (`@/lib/time`)

캡처 고정 시각: **2026-12-09 19:08 (한국 시간)**. 더미 시각은 "심는 날 기준 며칠 전 몇 시"(`when`)라 이 시각에서 기준과 같은 표기가 나온다.
오늘 날짜인데 아직 오지 않은 시각(오전에 처음 연 날의 '14:03' 등)은 하루 앞으로 옮긴다.

| 함수 | 결과 | 근거 |
|---|---|---|
| `formatListTime(ts, now?)` | 오늘 `오후 2:03` · 어제 `어제` · 올해 `12월 7일` · 작년 이전 `2025.12.15` | chats.jpg, video1 t074~t078, t112~t124 |
| `formatPostTime(ts, now?)` | 3일 전 `3일 전` · 12일 전 `11월 27일` (기준). 정한 것: 오늘 `오후 2:03`, 1~6일 전 `N일 전`, 7일 이상은 `formatListTime` 과 같음 | video1 t006, t022·t023 |
| `formatClock(ts)` | `오후 9:57` | video2 말풍선 |
| `formatDateChip(ts)` | `2026. 12. 08. 화` | video2 t010 스크롤 중 날짜 칩 |
| `formatDateDivider(ts)` | `2026년 7월 15일 수요일` | video1 t121 |
| `startOfDay`, `daysBefore`, `isSameDay`, `monthDayKey` | 보조 | |

- `now` 를 주지 않으면 시계의 `now()`(E1)를 쓴다. 시계가 실제 시각이면 예전(`Date.now()`)과 같다. 시계를 맞출 때 표기가 바로 바뀌게 하려면 화면이 `useNow()` 값을 넘긴다(E1).
- 해의 경계는 "달력의 해"다(2025.12.15 는 1년이 안 지났는데도 연도 표기 — video1 t124).
- `formatPostTime` 은 소식 화면이 먼저 정해 쓰던 규칙을 그대로 옮긴 것이다(소식 화면은 이제 이것을 쓴다).
- 미확인: 정오·자정의 시 표기(지금은 12), 미래 시각의 표기, 게시물 "N일 전"의 경계(4~11일 사이 어딘가)와 오늘 올린 글의 표기.

## 8. 한글 (`@/lib/hangul`)

| 함수·값 | 뜻 |
|---|---|
| `INDEX_BAR_LABELS` | 색인 막대: `ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ A F O Z #` (video1 t012 확대) |
| `indexKeyOf(name)` | 이름의 색인 칸: `ㄱ`~`ㅎ`(된소리는 예사소리 칸) · `A`~`Z` · `#` |
| `compareNames(a, b)`, `sortByName(items, nameOf)` | 가나다순: 한글 → 영문 → 기호, 묶음 안은 `Intl.Collator('ko')`. 같은 이름은 넣은 순서를 지킨다 |
| `initialOf(ch)`, `getChosung(text)` | 초성 |
| `findMatch(target, query)` → `{ start, end } \| null` | 부분 일치 + 초성(검색어의 자음 낱자는 초성으로 맞춤). 강조 범위(UTF-16 위치) |
| `matchesQuery(target, query)` | 위의 참/거짓 |

- 영상(video1 t012~t016)의 ㄱ·ㅇ 칸에서 본 순서 규칙이 그대로 나온다. 더미 예: `ㄱ.나` → `ㄱㄴ` → `ㄱ박` → `ㄱ서` → `ㄱㅈ` → `가람` → `가빈`, `ㅇ` → `ㅇ ㄱ` → `ㅇㄷㄹ` → `오리온`(테스트).
- 미확인: 막대의 A·F·O·Z 사이 글자(B~E 등)를 눌렀을 때 가는 칸, 목록 끝(영문·기호 줄)의 실제 순서.

## 9. 플래그

| 이름 | 값 | 뜻 |
|---|---|---|
| `seedState` | `'screenshot'`(기본) · `'video'` | `video` 면 채팅 목록 맨 위 방(`library`)의 안 읽은 수 4 → 배지 128(영상 상태). 판 이름에 들어가므로 값을 바꾸면 다시 심긴다. 대화(메시지)는 두 상태가 같다 |

## 10. 개발용 저장소 손잡이 `window.__talkDb`

개발 모드(`import.meta.env.DEV`: 개발 서버·테스트)에서만 `window.__talkDb` 에 Dexie 저장소(`db`)가 열려 있다. 배포판에는 없다.
형 선언은 `data/db.ts` 의 `declare global`(`Window.__talkDb?: typeof db`).

```js
// 개발자 도구 콘솔, 또는 캡처 도구의 --eval
await __talkDb.rooms.get('general')                                   // 방 하나
await __talkDb.friends.where('phone').equals('01000000001').first()   // 번호로 친구
await __talkDb.posts.orderBy('createdAt').reverse().toArray()          // 게시물
await __talkDb.rooms.update('library', { unreadCount: 9 })            // 값 바꿔 보기: 훅이 바로 다시 읽는다
```

- 바꾼 값은 저장소에 남는다. 되돌리려면 `?reseed` 로 다시 연다.
- 방의 마지막 메시지를 바꿀 때는 `messages` 만 고치지 말고 `rooms` 의 `last`·`lastMessageAt` 도 같이 고쳐야 목록이 맞는다(앱의 쓰기 함수는 `data/append.ts` 가 같이 고친다).
  편집 단계부터는 `window.__talkEdit`(E8)의 쓰기 함수를 쓰면 이런 파생 값이 함께 고쳐진다.

## 11. 테스트

`npm --prefix app run test` (vitest + jsdom + fake-indexeddb, `app/vitest.config.ts`, 시간대 Asia/Seoul).

| 파일 | 확인하는 것 |
|---|---|
| `lib/time.test.ts` | 시각 표기(`formatPostTime` 포함) |
| `lib/hangul.test.ts` | 초성·색인·정렬·검색(더미 이름으로) |
| `data/seed.test.ts` | 매번 같음·두 상태는 안 읽은 수만 다름, 수량(1496·13·5·124/128), 알림톡·오픈채팅 없음, 채팅 목록 26줄(맨 위는 `library`), 명세 4절 이름·미리보기, 1:1 방 이름 = 친구 이름, 친구 목록 맨 위 9줄·'ㅇ' 칸 12줄(그림 색 포함, 생성 이름이 끼어들지 않음), 생일·업데이트 순서, 번호 친구 2명·빈 방, 일반 방 대화의 흐름·글자 수·줄 수, 검색 "남"(친구 22·방 1·메시지 4), 게시물 5, 최근 검색어 4 |
| `data/store.test.ts` | 심기·쓰기·자동 응답·`findFriendByPhone`(01000000001 / 01000000002 / 그 밖)·`searchAll`("남", `messageRooms`) |
| `data/hooks.test.ts` | 훅이 다시 읽는지, `useFeedPosts`·`useRecentSearches`·`useRoomOrNull`, `getUnreadTotalSnapshot`, `window.__talkDb` |
| `lib/clock.test.ts` | 시계 세 상태, `bumpClock`(real → shift 포함)·`setClockTo`, 구독, `useNow`·`useNowPick` 다시 그리기, 시각 표기의 기본 '지금' = 시계(real 이면 `Date.now()` 와 같음) |
| `data/readCount.test.ts` | 읽음 숫자: 1:1(상대가 뒤에 말함·안내 문구·같은 시각·직접 정한 값), 단톡(참여자 목록·인원·말한 사람), 채널 |
| `data/edit.test.ts` | 쓰기 함수: 데이터 종류, 나·친구(따라 고치기, 지워도 방 남김), 방(만들기 기본값, 계산 값 무시, 지우면 메시지까지), 메시지(마지막 메시지·순서·시각 바꾸기·보낸 사람 바꾸기·지우기), 게시물, 최근 검색어 순서, 화면 내용 |
| `data/editFailure.test.ts` | 중간 실패: 저장소 일 하나 뒤의 다음 일을 일부러 실패시켜(`addMessage`·`updateFriend`·`deleteRoom`·`setRecentSearches`·`clearAllData`·`loadSampleData`·`importBackup`·시작 규칙 `?reseed`) 저장소·시계가 그대로인지. 꼭 있어야 하는 칸 비우기·`NaN` 거절 |
| `data/content.test.ts` | `useContent` 기본값·바꾼 값·되돌리기·첫 그림·모양 확인·null |
| `data/images.test.ts` | 참조, 1280 으로 줄이기(그림 읽기는 흉내), `useImageSrc`(그대로·object URL·지운 뒤 undefined), 안 쓰는 사진 지우기 |
| `data/backup.test.ts` | 내보내기 → 모두 지우기 → 가져오기 왕복(사진 바이트·화면 내용·시계까지 같음, 형식에 `;charset=` 이 붙은 사진도), 틀린 파일 11가지(빈 파일·같은 키 두 번·내 프로필 id 다름 포함)는 저장소를 바꾸지 않음 |
| `data/bootstrap.test.ts` | 시작 규칙 표 18줄(`planStart`), 저장소에 적용(배포 = 빈 계정, 개발 = 예시, 사용자 데이터 보호, 판, `seed=`, 옛 저장소), 시계 되살리기·저장, `window.__talkEdit` |
| `data/bootstrap.table.test.ts` | 처음 열 때 모든 경우: 배포·개발 × 저장소 6(비어 있음·옛 저장소·예시 같은 판·예시 다른 판·빈 계정·사용자 데이터) × 주소 5(없음·`seed=empty`·`seed=sample`·`seedState=video`·`reseed`) = 60 경우를 `applyStartRules` 로 저장소에 적용. 사용자 데이터는 "개발 서버 + 주소로 명시" 때만 지워지는지. `force` 없는 `seedIfNeeded`, 주소 읽기(`readStartRequest`) |

사진이 든 테스트(`images`·`backup`)는 그 파일 안에서만 전역 `Blob` 을 Node 의 것으로 바꾼다(jsdom 의 Blob 은 fake-indexeddb 를 지나면 빈 객체가 된다).

## 12. 정한 것

| 주제 | 정한 것 | 이유 |
|---|---|---|
| 알림톡·오픈채팅 | 방 종류·방·메시지·필드(`verified`, `closed`, `commentCount`)를 모두 뺐다. 지금 탭 배지(25)·더보기 빨간 점은 데이터에서 계산하지 않는다 | 사용자 결정(2026-12-09) |
| 채팅 목록 1번 줄 | 일반 더미 채널 `library`(`새봄도서관`, 미리보기 `[새봄도서관] 예약 도서 대출 안내` + 빈 줄 + 한 줄, 오늘 14:03, 0 / 영상 4). 그림은 `photo(160)`(공용 Avatar, 검사에서 가림). 메시지는 두 상태 모두 4개(3개는 안 읽은 수를 위한 짧은 글) | ARCHITECTURE 9절·chats 명세 1.1.5. 이름·문장은 새로 지은 가상의 기관 |
| 채널 그림 | 채팅 화면이 잘라 둔 로고(`/assets/chats/logo-<id>.png`)를 `avatar: { kind: 'image' }` 로 넣었다 | chats 명세 2.4·5.1. 목록 줄은 `room.avatar` 를 그린다 |
| 사진이던 자리 | chats 명세가 "기본"이라 한 곳(5·20·21·23번 줄, 4칸 묶음의 왼쪽 위 사진 칸)은 기본 그림. 색은 근거가 없어 정한 값(하늘 파랑, 선생님 보라·민트, 상점 파랑, 묶음 칸 민트) | chats 명세 2.4·4절 |
| 줄바꿈 자리 | 채팅 목록 미리보기는 기준 화면에서 줄이 바뀐 자리에 `\n` 을 넣고, 둘째 줄 끝에 말줄임이 보이는 글은 셋째 줄을 지어 붙였다(채널 문구 중 화면에 안 보이는 뒷부분은 지어 넣은 것) | 글자 폭이 조금 달라도 줄이 같은 자리에서 바뀌게 |
| 1:1 방 이름·그림 | 방 더미에 적지 않으면 상대 친구의 것을 쓴다(친구 이름을 고치면 방 이름도 따라간다) | 한 내용이 두 곳에 있으면 어긋난다 |
| 연락처로 추가 | `01000000001` = 보라 기본 그림 `차은비`, `01000000002` = 파랑 기본 그림 `한유진` = 빈 방 `empty` 의 상대. 그 밖의 번호(예전 `01012345678` 포함)는 찾지 못함 | 총괄 지시. 빈 방 이름도 `한유진`. 이름은 2차 개인정보 재점검(2026-12-10)에서 다시 지었다(아래 "2차 개인정보 재점검") |
| 일반 방 상대 | `하늘`, 파랑 기본 그림 | chats·search·room 명세 4절. 색은 근거가 없어 정한 값 |
| 생일 3번 | `임도윤`(명세가 처음 적은 이름 대신. 지금은 명세 표도 이 값) | 이름 순 정렬에서 그림 순서(사진·사진·파랑·사진·파랑)를 지키려고 |
| 개인정보 점검으로 바꾼 명세 더미 | 친구 목록 8번(→ `가을남쪽바다사진관`), 'ㅇ' 칸 12번(→ `아침이슬`), 검색 메시지 2(→ `…연말 휴가때는 남쪽 바닷가에서…`) | 명세가 처음 적은 더미가 기준 값과 너무 가까웠다(기준 값은 어디에도 적지 않는다). 지금은 각 명세 표도 이 값 |
| 채팅 목록 더미 세 곳 | `team-2` 이름 `주말 아침 풋살 축구 동호회 연락방`·미리보기 `구장 예약했어요`, `iwinv` 금액 `3,300원`, `team-1` 이름(지금 `배드민턴 번개` — 아래 "2차 개인정보 재점검") | 명세 4절의 더미가 기준 모임 이름의 짜임·성격을 따르거나 기준 금액과 같았다 |
| 일반 방 어제 대화 | room 명세 4절의 새 더미(선물받은 화분 이야기) 그대로. 명세가 앱 글꼴로 잰 글자 폭을 기준 말풍선 폭에 맞춰 지었다(room 요청 2번). 넣기 전에 기준 화면(video2)과 문장마다 대조해 같은 문장·같은 뜻의 문장이 없음을 확인했다 | `node tools/check.mjs room` 이 좋아졌다(2026-12-09: bottom 2.80→2.59%, mid 3.72→2.57%, fastscroll 6.12→4.98%, keyboard 4.05→3.89%). 글자를 바꾸면 말풍선 폭이 달라지므로 room 이 고친다 |
| 게시물 4 본문 | 명세 문장에서 "새로 산" → "새"(`새 화분에 꽃이 피었어요🌷 …`) | 명세 문장은 앱 글꼴에서 본문 폭 660 을 넘어 두 줄이 된다. 기준은 한 줄(feed 요청 1번) |
| 검색 "남" 친구 | 22명. 이름 순 첫 넷 = `가을남쪽바다사진관`(목록 8번과 같은 사람) · `박남희` · `이남규` · `정남문앞꽃집`, 나머지 18명은 그 뒤. 명세가 처음 적은 이름 하나는 이름 순으로 둘째가 되어 쓰지 않았다. 이름 생성기에서 "남"을 뺐다 | 카드의 "+18" |
| 검색 "남" 채팅방 | 제목 또는 마지막 메시지 본문으로 맞춘다 → 하나머니 하나(마지막 메시지 셋째 줄 `남은 포인트를 확인해 보세요.`) | 기준에서 제목에 검색어가 없는 방이 나왔는데 이유는 미확인 |
| 검색 "남" 메시지 | 4개: 12월 7일 일반 방 **상대(`하늘`, 파랑 기본 그림) 글** `오늘 남산 산책 사진 정리해서 보내 줄게요` → 12월 7일 버거킹(광고 문구 `크리스퍼™ 이들의 만남을 아직` + 지어 넣은 앞뒤) → 12월 4일 일반 방 상대 글 → 12월 4일 하나머니. 넷째가 있어 "더보기"가 맞다 | 결과 줄은 보낸 사람의 그림을 그리고, 기준의 0번 줄 그림은 파랑 기본 그림이다. 기준에서 그 줄은 내 글로 보였지만(이름이 "나"와 같음) 내 프로필은 민트라 내 글로 두면 그림이 달랐다. 까닭(진짜 앱이 검색 결과에서 내 글에 다른 그림을 보이는지)은 모르므로 동작을 짐작해 만들지 않고 예시 데이터를 상대 글로 골랐다(2026-12-10 cleanup, `SEED_VERSION` 7 — docs/requests/search.md 2). 둘째 줄도 기준처럼 2자 이름 \| 2자 방 이름 |
| 게시물 5 | 사진 3장, 좋아요 7, 댓글 0 | 영상에 없음 → 소식 화면이 먼저 쓰던 임시 값 |
| 업데이트 프로필 | 1번 `민지` = 게시물 1·2 의 쓴 사람, 바꾼 때 = 게시물 1 의 시각(3일 전 21:40). 나머지 12명은 그보다 앞(새 이름 8개는 목록 맨 위 9줄·'ㅇ' 칸 12줄에 끼어들지 않는 이름) | 같은 사람·같은 사건 |
| 최근 검색어 | `날씨` · `주말여행` · `맛집 추천` · `영화관`(search 명세 4절) | |
| "내가 공감했는지" | 필드를 두지 않는다 | 총괄 지시(근거 없음. measure-room 요청은 확정 아님) |
| 같은 이름의 순서 | id 순(저장소가 id 순으로 돌려주고 `sortByName` 은 순서를 지킨다) | 'ㅇ' 칸 1·2번 줄(같은 이름 'ㅇ')의 순서 |
| 편집 준비 | (2차) 쓰기 함수(편집용)·시계·빈 계정은 아직 만들지 않았다. 화면에 보이는 사람이 만든 내용 중 빠진 것은 게시물·최근 검색어였고 그것만 더했다. → 편집 단계에서 만들었다(E1~E10) | 총괄 지시 |
| 없는 방 | `useRoom` 의 뜻은 그대로 두고 `useRoomOrNull` 을 더했다 | 있는 훅의 뜻을 바꾸지 않는다(총괄 지시) |
| 판 번호 | `SEED_VERSION` 은 data 만 올린다. 한 파일에 담당은 하나이고 `seed/index.ts` 는 data 담당이다 | 캡처·테스트는 늘 빈 저장소라 판 번호를 기다리지 않아도 된다 |
| 2차 개인정보 재점검(2026-12-10, data) | 기준 이름의 짜임(기호 배열·머리 글자·호칭·괄호·이름 속 번호 꼴)이나 같은 줄의 글자를 따르던 더미를 다시 지었다. 친구 목록 1번 `ㄱ`·4번 `ㄱ우체국옆세탁소`, 'ㅇ' 칸 3번 `ㅇㄱ`·5~8번 `ㅇㅂ` `ㅇㅅ` `ㅇㅈ` `ㅇㅎ`·11번 `아주 작은 서점`(seed/friends.ts), 1:1 상대 `윤재민`(direct-a)·`민서 엄마`(teacher-a)·`피아노 학원`(teacher-b), `group-club` 이름 `주말 보드게임 모임`, `team-1` 이름 `배드민턴 번개`(seed/chats.ts), 번호 친구 `차은비`·`한유진`(seed/friend-add.ts), 검색 프로필 0~3 의 이름·상태·태그(screens/search/content.ts `FIXED_RESULTS`), 연락처로 추가 검사의 이름 칸 글자 `하`(tools/specs/friend-add.json). `SEED_VERSION` 6 | 지킨 것은 정렬 자리·그림 색 순서와, 검사가 가린 칸 안에 드는 길이뿐이다. 명세 4절의 "기준의 형태" 칸도 글자 수·줄 수만 남겼다 |
| 마지막 개인정보 점검(2026-12-10, privacy-data) | docs/audit/final-audit-privacy-final.json 의 friends·feed·chats·search 발견을 고쳤다. 업데이트 프로필 4·5번째 칸 `이하은`·`정원가꾸는사람`(말줄임은 화면이 자른다), 생일 5번 `한소율`, 목록 2·3·8번 `ㄱ나들이`·`ㄱ사과농장`·`가을남쪽바다사진관`과 상태, 'ㅇ' 칸 10·11 상태와 12번 `아침이슬`(seed/friends.ts), 소식 쓴 사람 `햇살가득한오후`(seed/feed.ts), `direct-b` 상대 `박세아`·`team-2` 이름(대괄호 뺌, seed/chats.ts), 검색 친구 03·06·19 `정남문앞꽃집`·`주남윤`·`★남쪽하늘`(seed/search.ts). `SEED_VERSION` 8 | 앞선 값이 기준 값의 짜임(이모티콘·기호 꼬리, 자모 머리 수, 대괄호 모임 이름, 앞말+빈칸+이름 3자)을 따르거나 기준 친구의 실제 2자 이름을 품었다. 지킨 것은 정렬 자리·그림 색 순서·검색 결과 개수와 차례뿐이다 |
| 생성 이름의 우연 일치 | 이름 생성기(seed/random.ts)가 만든 이름 하나가 기준 화면의 다른 자리 이름과 우연히 같았다(2차 개인정보 재점검). 흔한 이름이 난수로 나온 것이고 자리도 달라 우연으로 받아들였다. 기준 이름 목록으로 거르는 코드는 만들지 않는다 | 거르려면 기준 이름을 코드에 적어야 해서 그 자체가 기준 값 복사다 |

## 13. 미확인

- 채팅 목록 20번 줄(`teacher-a`)의 안 읽은 수: 기준(video1 t077·t078)에는 배지가 없는데(chats 명세 2.4 도 0) 데이터는 1 이다. 총괄 지시대로 목록 표는 맨 위 줄만 바꿨다(이 줄을 0 으로 하면 합 124 를 다른 방에서 맞춰야 한다).
- 게시물의 상대 시각 경계, 오늘 올린 글의 표기(7절).
- 검색에서 채팅방이 무엇으로 맞는지(12절).
- 업데이트 프로필 수 13 에 광고 칸이 들어가는지(친구 13명으로 둠).
- 기준의 검색 메시지 0번 줄(내 글로 보임) 그림은 파랑 기본 그림인데 내 프로필은 민트다(이유 미확인). 예시 데이터는 이 줄을 상대(파랑 기본 그림) 글로 두어 화면을 기준과 맞췄다(12절 "검색 "남" 메시지", 2026-12-10 cleanup).

## 더미 파일 담당

이 절이 생기면 data 의 2차 작업이 끝난 것이다. 이제 각 묶음은 아래 표의 **자기 파일만** 고친다(한 파일에 담당은 하나).

| 파일(`app/src/data/`) | 담당 | 바꾸는 것 |
|---|---|---|
| `seed/friends.ts` | friends | 친구 탭에 보이는 친구: 업데이트 프로필 13(`UPDATED_FRIENDS`)·오늘 생일 5(`BIRTHDAY_FRIENDS`)·목록 맨 위 9줄(`LIST_TOP_FRIENDS`)·'ㅇ' 칸 12줄(`O_SECTION_FRIENDS`)의 이름·상태 메시지·그림·바꾼 때, 친구 수 `FRIEND_COUNT` |
| `seed/chats.ts` | chats | 채팅 목록의 방 36(`ROOMS`: 이름·그림·종류·인원·알림 끔·안 읽은 수·마지막 메시지·시각·자동 응답), 1:1 상대 친구 7명(`CHAT_FRIENDS`), 영상 상태의 안 읽은 수(`VIDEO_UNREAD`) |
| `seed/room.ts` | room | 대화 전체가 있는 방의 메시지(`ROOM_MESSAGES`, 지금은 `general` 의 어제 대화) |
| `seed/feed.ts` | feed | 소식 게시물(`POSTS`)과 그 쓴 사람(`FEED_FRIENDS`) |
| `seed/search.ts` | search | 검색 "남"을 위한 친구(`SEARCH_FRIENDS`)·메시지(`SEARCH_MESSAGES`), 최근 검색어(`RECENT_SEARCHES`) |
| `seed/friend-add.ts` | friend-add | 번호로 찾는 친구(`PHONE_FRIENDS`, `PURPLE_FRIEND_PHONE`, `EMPTY_ROOM_FRIEND_PHONE`)와 빈 방(`EMPTY_ROOM`) |
| `seed/profile.ts` | data(profile 묶음 길) | 친구 프로필 길(video3 k090~k103): 소식 쓴 사람과의 1:1 방(`PROFILE_ROOM`·`PROFILE_ROOM_MESSAGES`), 그 친구에게 덧붙이는 배경(`PROFILE_FRIEND_EXTRAS` — `buildFriends` 가 합침), 게시물 13개(`PROFILE_POSTS`, 소식 글보다 오래됨). 2026-12-11 후속 |
| `seed/index.ts` | data | 모아서 저장소 모양으로 바꾸기(`buildSeed`), 나머지 친구를 이름 생성기로 채우기, `SEED_VERSION` |
| `seed/ids.ts`, `seed/shapes.ts` | data | 여러 파일이 함께 가리키는 id(`ROOM_ID`, `FRIEND_ID`), 더미의 꼴(형). 새 id·필드가 필요하면 data 에 요청 |
| `seed/me.ts`, `seed/random.ts`, `seed/when.ts`, `seed/avatars.ts` | data | 나(`홍길동`, 설정 화면의 가짜 번호·이메일), 이름·상태 메시지 생성기, 시각 적는 법(`when`), 그림 도우미(`tone`·`photo`·`group`, 프로필 배경 자리 `backgroundPlaceholder()` — #767676 한 색 SVG data URL, 흰 글자가 얹히는 자리) |
| `seed.test.ts` | data | 더미 표 검사. 더미를 바꿔 깨지면 의도한 변경인지 보고 data 에 고쳐 달라고 요청 |

**서로 걸린 값**(한쪽을 바꾸면 다른 담당과 맞춰야 한다. `seed.test.ts` 가 지킨다):

- 업데이트 프로필 1번 친구(`FRIEND_ID.updatedFirst`, friends) = 게시물 1·2 의 쓴 사람(feed). 그 친구가 프로필을 바꾼 때 = 게시물 1 의 시각.
- 일반 방 상대 `하늘`(`FRIEND_ID.general`, chats) = 답장 머리줄의 이름 `PARTNER_NAME`(room).
- 친구 목록 8번 `가을남쪽바다사진관`(friends) = 검색 "남" 친구 1번(search). 어느 파일이든 새 이름·문장에 "남"이 들어가면 검색 "남"의 수가 바뀐다.
- 채팅 목록 하나머니의 마지막 메시지(chats)에 든 "남" = 검색 "남"의 채팅방 결과(하나뿐). 다른 방의 이름·마지막 메시지에는 "남"을 넣지 않는다.
- 검색용 메시지(search)는 `general`·`burgerking` 방에 들어간다. 그 방의 마지막 메시지보다 앞 시각이어야 채팅 목록 미리보기가 그대로다.
- 친구 목록 맨 위 9줄·'ㅇ' 칸 12줄(friends) 사이에 다른 파일의 친구가 이름 순으로 끼어들면 안 된다(생성 이름은 data 가 막아 둠).
- 채팅 탭 배지 124 / 영상 상태 128 = chats 의 안 읽은 수 합(+ `VIDEO_UNREAD`).
- 빈 방 이름 = `01000000002` 친구 이름(friend-add). room 의 `room-empty` 검사가 이 이름 자리(폭 130)를 가리므로 그 안에 드는 길이여야 한다. 결과 카드 이름 자리(폭 160, 가운데 맞춤)도 같다.
- 1:1 상대·번호 친구(chats·friend-add)도 친구 목록에 들어간다. 목록 맨 위 9줄·'ㅇ' 칸 12줄 사이에 오지 않는 이름이어야 한다(`seed.test.ts` 가 지킨다).
- 친구 프로필 길(data, `seed/profile.ts`)의 상대 = 소식 쓴 사람(feed `FEED_FRIENDS`). 그 친구의 그림이 기본 그림으로 바뀌면 프로필 사진 크게가 열리지 않는다. 게시물 13개는 소식 글(15일 전)보다 오래되어야 소식 화면 끝에 붙고(소식 검사 자리 그대로), 방 대화(40일 전)는 다른 방보다 오래되어야 채팅 목록 맨 아래다(`seed.test.ts` '친구 프로필 길').

**고치는 법**: 5절. 줄이면 — 자기 파일만 고치고 `npm --prefix app run test` 로 확인한 뒤, 바꾼 것을 `docs/requests/<담당>.md` 에 적어 data 에 알린다
(`SEED_VERSION`·`seed.test.ts` 는 data 가 고친다). 이름·문장은 새로 짓고 기준을 고쳐 쓰지 않는다(COMMON 1.2).

## 편집 단계 약속(이름·형 — 다 만듦)

> edit-data 가 2026-12-10 에 이름과 형을 먼저 만들고(빈 구현, edit-core 가 이 절을 보고 이었다) 내용을 채웠다. **모두 동작한다.**
> 아래 이름·형은 바꾸지 않는다(더할 수는 있다). 쓰는 법은 E1~E10절, EDITING 과 다르게 한 것은 docs/EDITING.md 9절.

| 모듈 | 이름 | 형 · 뜻 |
|---|---|---|
| `@/lib/clock` | `ClockState` | `{ mode: 'real' } \| { mode: 'shift'; offsetMs } \| { mode: 'frozen'; at }` |
| | `now()` | `() => number` — `Date.now()` 대신 |
| | `useNow(tickMs?)` | `(tickMs = 30000) => number` — tickMs 마다, 시계 상태가 바뀌면 바로 다시 그림 |
| | `useNowPick(pick, tickMs?)` | `<T extends string \| number \| boolean>(pick: (now) => T) => T` — 값이 바뀔 때만 다시 그림(더한 것) |
| | `useClockState()` · `getClockState()` · `subscribeClock(fn)` | 읽기·구독 |
| | `setClockState(s)` · `setClockTo(ts, running)` · `bumpClock(ms)` | 바꾸기(저장은 data 가 한다) |
| | `isClockState(v)` · `NOW_TICK_MS` | |
| `@/data/edit` | `updateMe(patch)` · `addFriend(input) → id` · `updateFriend(id, patch)` · `deleteFriend(id)` | EDITING 2.4 그대로 |
| | `createRoom(input) → id` · `updateRoom(id, patch)` · `deleteRoom(id)` | |
| | `addMessage(input) → id` · `updateMessage(id, patch)` · `deleteMessage(id)` | |
| | `addPost(input: Omit<Post,'id'\|'createdAt'> & { createdAt? }) → id` · `updatePost(id, patch)` · `deletePost(id)` | 게시물 |
| | `addRecentSearch({ query, searchedAt? }) → id` · `updateRecentSearch(id, patch)` · `deleteRecentSearch(id)` · `moveRecentSearch(id, toIndex)` · `setRecentSearches(queries: string[])` | 최근 검색어(보이는 순서 = 최근 것부터) |
| | `setContent(key, value)` · `resetContent(key)` | `@/data/content` 의 것을 다시 내보냄 |
| | `putImage(blob) → 'img:<id>'` · `deleteImage(ref)` · `getImageSize(ref) → { width, height } \| undefined` | `@/data/images` 의 것을 다시 내보냄 |
| | `loadSampleData(state?)` · `clearAllData()` · `exportBackup() → Blob` · `importBackup(blob)` · `BackupError` | |
| `@/data/content` | `useContent<T>(key, defaults): T` · `readContent<T>(key, defaults): T` | 바꾼 값이 없으면 defaults. 첫 그림부터 바꾼 값 |
| `@/data/images` | `useImageSrc(ref?): string \| undefined` | 'img:' → object URL(읽는 중·지워진 사진은 undefined), 그 밖은 그대로 |
| | `isImageRef(v)` · `imageIdOf(ref)` · `imageRefOf(id)` · `fitWithin(w, h, max?)` · `MAX_IMAGE_SIDE`(1280) · `pruneUnusedImages()` | |
| `@/data/readCount` | `unreadCountOf(message, roomMessages, room): number` · `unreadCountsOf(roomMessages, room): Map<Message, number>` | 방 전체는 뒤의 것을 한 번 |
| `@/data/settings` | `Dataset = 'empty' \| 'sample' \| 'user'` · `useDataset()` · `readDataset()` | 편집 메뉴 표시용 |
| `@/data/types` | `Message.unreadOverride?: number` · `Message.image.src?: string` · `ChatRoom.members?: RoomMember[]` · `RoomMember = { id, name, avatar }` · `PostPhoto.src?: string`(더함) | |

## E1. 시계 (`@/lib/clock`)

앱 전체의 '지금'은 시계 하나에서 나온다(EDITING 1절 "시계"). 저장소에 의존하지 않는 순수 모듈이다.

| 상태 | 뜻 | `now()` |
|---|---|---|
| `{ mode: 'real' }` | 실제 시각(기본) | `Date.now()` 와 같다 |
| `{ mode: 'shift', offsetMs }` | 원하는 시각에서 실제처럼 흐른다 | `Date.now() + offsetMs` |
| `{ mode: 'frozen', at }` | 그 시각에 멈춘다 | `at` |

| 이름 | 하는 일 |
|---|---|
| `now()` | 지금(ms). 화면·데이터 모두 `Date.now()`·인자 없는 `new Date()` 대신 쓴다 |
| `useNow(tickMs = 30000)` | 지금. `tickMs` 마다, 그리고 시계 상태가 바뀌면 바로 다시 그린다. 시각 표기를 그리는 부품이 쓴다 |
| `useNowPick(pick, tickMs?)` | `pick(now)` 의 값(문자열·숫자·참거짓)이 **바뀔 때만** 다시 그린다. 예 `useNowPick(monthDayKey)` = 오늘 날짜(생일 목록). 큰 목록을 30초마다 다시 그리지 않으려고 더했다 |
| `useClockState()` · `getClockState()` · `subscribeClock(fn) → 끄기` | 상태 읽기(시계 시트 등) |
| `setClockState(s)` | 상태를 바꾼다(같은 상태면 아무 일도 없다. 넘긴 객체는 복사한다) |
| `setClockTo(ts, running)` | 그 시각으로: `running` 이면 shift(그 시각부터 흐름), 아니면 frozen(멈춤) |
| `bumpClock(ms)` | 건너뛰기(+1분 = `60_000`). frozen 은 `at`, shift 는 `offsetMs` 를 옮긴다. **real 에서 부르면 그만큼 어긋나 흐르는 shift 가 된다** |
| `isClockState(v)` · `NOW_TICK_MS`(30000) | 모양 확인(저장소·백업에서 읽은 값) · 기본 주기 |

- 저장: 상태가 바뀔 때마다 data 가 settings 표(key `clock`)에 저장하고, 앱을 열 때 첫 화면 전에 되살린다(`prepareData`). 화면·편집 부품은 저장을 신경 쓰지 않는다.
  개발 서버에서 시계를 바꾸고 새로 고침해도 그 시계로 열린다(캡처로 확인: 하루 뒤로 멈춘 뒤 새로 고침 → 오늘 글이 "어제"로).
- `lib/time.ts` 의 `formatListTime(ts, now?)`·`formatPostTime(ts, now?)` 는 `now` 를 주지 않으면 `now()` 를 쓴다(시계가 real 이면 예전과 같다 — `lib/clock.test.ts`).
- **시계를 맞출 때 표기가 바로 바뀌게 하려면** 화면이 `useNow()` 로 받은 값을 넘겨야 한다. 기본값만 쓰면 그 줄이 다른 이유로 다시 그려질 때까지 옛 표기가 남는다(지금 화면들이 그렇다 — docs/requests/edit-data.md 1번).
- `Date.now()` 를 읽는 곳은 시계 모듈뿐이다(2026-12-10 `app/src` 검색, 테스트 제외). 누름 간격처럼 실제로 흐른 시간을 재는 곳은 이벤트 `timeStamp`·`performance.now()` 를 쓴다(시계를 멈춰 두어도 재야 하므로).

```tsx
import { useNow, setClockTo, bumpClock, setClockState } from '@/lib/clock'
import { formatListTime } from '@/lib/time'

function TimeLabel({ at }: { at: number }) {
  const now = useNow() // 30초마다 + 시계를 맞추면 바로
  return <span>{formatListTime(at, now)}</span>
}

// 시계 시트(edit-core)
setClockTo(Date.parse('2026-12-08T21:00:00+09:00'), true) // 어제 밤 9시부터 흐르게
bumpClock(10 * 60_000) // +10분
setClockState({ mode: 'real' }) // 실제 시각으로
```

## E2. 쓰기 함수 (`@/data/edit`)

공통:

- 모두 `async` 이고 **하나가 트랜잭션 하나**다. 실패하면(없는 방·없는 친구 등은 `Error`) 아무것도 바뀌지 않는다.
- 부르면 settings 의 데이터 종류가 `'user'` 가 된다(예외: `loadSampleData` → `'sample'`, `clearAllData` → `'empty'`). 예시 데이터를 불러와 고쳐도 사용자 데이터다(E6).
- 고친 뒤 읽기 훅(`useRooms`, `useMessages`, `useFriends`, `useContent` …)이 저절로 다시 읽는다. 화면은 따로 새로 고치지 않는다.
- `patch` 의 값을 `undefined` 로 주면 그 필드를 지운다(상태 메시지 비우기 등). 기본 키(`id`)는 `patch` 에 있어도 무시한다(편집 시트가 객체 전체를 넘겨도 된다).
- 단, 꼭 있어야 하는 칸은 비울 수 없고 숫자 칸은 유한한 숫자여야 한다. 어기면 `Error`(무슨 칸인지 적힌 한국어)를 던지고 아무것도 바꾸지 않는다(`assertRow`·`ROW_RULES`, `data/edit/shared.ts`).
  나: `name`·`talkId`·`avatar` / 친구: `name`·`avatar`·`addedAt` / 방: `kind`·`title`·`avatar`·`unreadCount` / 메시지: `roomId`·`senderId`·`kind`·`createdAt` /
  게시물: `authorId`·`kind`·`createdAt`·`photos`·`likeCount`·`commentCount` / 최근 검색어: `query`·`searchedAt`. 숫자 칸: 위의 시각·수와 `profileUpdatedAt`·`memberCount`·`unreadOverride`(있을 때).
  글 칸(있을 때 글이어야 함, `RowRule.texts`): 나의 `phone`·`email`(설정 화면이 그대로 글자로 그린다 — 2026-12-11 후속).
  왜: 메시지의 시각을 비우거나 `NaN` 을 넣으면 그 메시지가 색인(`[roomId+createdAt]`)에서 빠져 화면에서 사라지고, 화면에서 다시 고칠 수도 지울 수도 없게 된다.
- 시각을 주지 않으면 지금(`now()`, 시계). 새 id 는 `<종류>-<무작위 8자>`(`friend-k3j9x0qa`, `room-…`, `post-…`, `search-…`, `photo-…`)이고 메시지 번호는 자동 증가다.

| 함수 | 하는 일 · 정한 것 |
|---|---|
| `updateMe(patch)` | 내 이름·그림·상태 메시지·카톡 아이디·배경, 설정 화면의 전화번호·이메일(`phone`·`email` — `''` 은 비운 것으로 칸이 남는다, `undefined` 는 칸을 지워 옛 화면 내용 값으로 돌아간다) |
| `addFriend(input) → id` | 친구 더하기. `addedAt`(친구가 된 시각, "친구추가순") 기본 지금. **한 번호에는 친구 하나만**: 같은 번호(숫자만 견줌)의 다른 친구가 있으면 Error `같은 번호의 친구가 이미 있습니다(이름)` — 찾기가 그 번호의 첫 친구만 돌려주므로. `updateFriend` 도 번호를 바꿀 때 같은 규칙(번호를 그대로 두면 보지 않는다). 모든 시트가 이 오류 글을 알림으로 보인다 |
| `updateFriend(id, patch)` | 이름·그림이 바뀌면 같은 트랜잭션에서 따라 고친다: 그 친구와의 1:1 방 이름·그림(방에서 따로 바꾸지 않은 경우 = 옛 값과 같을 때만), 그 친구가 보낸 메시지의 `senderName`·`senderAvatar`, 방 참여자 목록(`members`). 게시물 머리는 읽을 때 붙으므로 저절로 따라간다 |
| `deleteFriend(id)` | 친구만 지운다. 그 친구와의 방·메시지는 남는다(방 이름·말풍선 이름은 저장된 그대로). 그 친구의 게시물은 남지만 소식에서는 빠진다(`useFeedPosts` 는 쓴 사람이 없는 글을 그리지 않는다) |
| `createRoom(input) → id` | 아래 표 |
| `updateRoom(id, patch)` | 이름·그림·종류·참여자·인원·알림 끔·안 읽은 수(목록 배지)·자동 답장 … **`last`·`lastMessageAt` 은 메시지에서 계산하는 값이라 `patch` 에 있어도 무시한다** |
| `deleteRoom(id)` | 방과 그 메시지 전부 |
| `addMessage(input) → 번호` | 메시지 넣기(방이 없으면 실패). 지난 시각이면 그 자리(시각 순)에 끼어든다. 방의 마지막 메시지(목록 미리보기·시각·순서)를 다시 계산한다. **방의 안 읽은 수는 바뀌지 않는다**(방 시트에서 `updateRoom` 으로 정한다). 보낸 사람이 나·안내 문구(`'system'`)가 아니고 `senderName`·`senderAvatar` 를 주지 않으면 친구 → 방 참여자(`members`)에서 찾아 채운다 |
| `updateMessage(id, patch)` | 글·보낸 사람·시각·종류·공감·답장·읽음 숫자(`unreadOverride`)·사진 … 시각을 바꾸면 보이는 순서와 마지막 메시지가 바뀐다(같은 시각이면 번호 순). 보낸 사람을 바꾸면 이름·그림을 새 사람 것으로 채운다(나로 바꾸면 지운다). 다른 방으로 옮기면 두 방 모두 다시 계산 |
| `deleteMessage(id)` | 지운 뒤 마지막 메시지를 다시 계산. 마지막 하나를 지우면 방이 채팅 목록에서 빠진다(대화 없는 방) |
| `addPost(input) → id` · `updatePost(id, patch)` · `deletePost(id)` | 게시물. `createdAt` 기본 지금. 사진은 `photos: [{ width, height, src: 'img:…' }]` |
| `addRecentSearch({ query, searchedAt? }) → id` | 맨 앞(가장 최근)에 더한다. 시계를 과거로 맞춰 둬도 맨 앞이 되게 시각을 정한다 |
| `updateRecentSearch(id, patch)` · `deleteRecentSearch(id)` | |
| `moveRecentSearch(id, toIndex)` | 보이는 순서의 `toIndex` 자리로(0 = 맨 앞, 범위를 넘으면 끝으로). 순서 = 검색한 시각이라 시각을 다시 매긴다 |
| `setRecentSearches(queries)` | 전체를 이 목록(보이는 순서)으로 바꾼다. 같은 글자는 id 를 이어 쓴다. 목록 필드(`kind: 'list'`)를 저장할 때 |
| `setContent` · `resetContent` | E3 |
| `putImage` · `deleteImage` · `getImageSize` | E4 |
| `loadSampleData(state = 'screenshot')` | 예시 데이터(홍길동)로 바꾼다. 지금 내용은 모두 사라진다(사진·화면 내용 포함). 데이터 종류 `'sample'`. **시계는 그대로**(예시 데이터는 시계의 '지금' 기준 "며칠 전 몇 시"로 만들어지므로 어느 시각에서든 기준과 같은 표기). `'video'` 는 영상 상태(배지 128) |
| `clearAllData()` | 빈 계정으로: 나 = 이름 "나"·민트 기본 그림·상태 메시지 없음·카톡 아이디 빈칸, 나머지 표(친구·방·메시지·게시물·최근 검색어·화면 내용·사진·설정) 0, 데이터 종류 `'empty'`, 시계 실제 시각 |
| `exportBackup` · `importBackup` · `BackupError` | E7 |

확인 대화상자는 부르는 쪽(편집 메뉴)이 띄운다(EDITING 1절 "데이터 보호").

방 만들기(`createRoom`)에서 정하지 않은 값:

| 값 | 채우는 것 |
|---|---|
| `id` | 새 id. 주면 그 id(이미 있으면 실패) |
| 1:1(`kind: 'direct'`) + `friendId` | 이름·그림·참여자 = 그 친구(없는 친구면 실패) |
| `title` | 참여자 이름을 `", "` 로 이은 것(참여자도 없으면 빈 이름) |
| `avatar` | 참여자 그림(2명 이상이면 2x2 묶음, 최대 4명), 없으면 파랑 기본 그림(정한 값) |
| `memberCount`(제목 옆 숫자) | 단체방·팀채팅은 참여자 수 + 나 |
| `unreadCount` · `bot` | `0` · `{ enabled: false }`(자동 답장 꺼짐, EDITING 1절) |

메시지가 없는 방은 채팅 목록에 나오지 않는다(첫 메시지를 넣으면 나온다 — 예전과 같다).

```ts
import { addFriend, addMessage, createRoom, updateMessage, updateRoom } from '@/data/edit'
import { ME_ID } from '@/data/types'
import { now } from '@/lib/clock'

const friendId = await addFriend({ name: '테스트', avatar: { kind: 'default', tone: 'blue' } })
const roomId = await createRoom({ kind: 'direct', friendId }) // 이름·그림 = 친구
await addMessage({ roomId, senderId: ME_ID, kind: 'text', text: '뭐해?' }) // 시각 = 지금(시계)
const reply = await addMessage({ roomId, senderId: friendId, kind: 'text', text: '밥 먹어' })
await updateMessage(reply, { createdAt: now() - 3_600_000 }) // 한 시간 앞으로 → 순서·목록 미리보기가 바뀐다
await updateRoom(roomId, { unreadCount: 1 }) // 목록 배지는 직접 정한다
```

## E3. 화면 내용 (`@/data/content`)

광고·배너·탭 배지 같은 화면 내용의 기본값은 각 화면 폴더의 `content.ts` 에 두고, 사용자가 바꾼 값만 content 표에 `<묶음>.<항목>` 키로 둔다(EDITING 1절 "화면 내용", 2.2절).

| 이름 | 하는 일 |
|---|---|
| `useContent<T>(key, defaults): T` | 바꾼 값이 없으면 `defaults` 를 **그대로**(같은 객체) 돌려준다. 바꾸거나 되돌리면 다시 그린다 |
| `readContent<T>(key, defaults): T` | 훅 밖에서 지금 값(편집 시트를 열 때의 처음 값 등) |
| `setContent(key, value)` | 바꾼다. 값은 기본값과 같은 모양(사진은 `'img:<id>'`). `undefined` 는 실패(되돌리기는 `resetContent`) |
| `resetContent(key)` | 기본값으로 |

- 첫 그림부터 바꾼 값이다: content 표는 작아서 첫 화면 전에(`prepareData`) 메모리에 읽어 두고, 바뀌면(이 탭의 쓰기·백업 가져오기·다른 탭) 따라간다. 기본값이 깜빡이지 않는다.
- 저장된 값의 모양이 기본값과 다르면(배열 자리에 글자, 객체 자리에 숫자 등) 무시하고 기본값을 준다. 깊이 보지는 않으므로 편집 시트는 기본값의 필드를 모두 채워 저장한다.
- `null` 은 늘 받는다: 기본값의 형이 `X | null` 인 내용(`SEARCH_AD`, `PROMO_TOOLTIP` 등)은 `setContent(key, null)` 로 숨긴다. 형에 `null` 이 없는 키에는 `null` 을 저장하지 않는다.
- `defaults` 에는 모듈 상수를 넘긴다(바꾼 값이 없을 때 같은 객체가 돌아오므로 `useMemo` 등이 깨지지 않는다).
- 정해진 키: `chrome.tabBadges` = `{ now: number; moreDot: boolean; chats?: number | null }`(EDITING 1절 "배지", 기본 `TAB_BADGE_CONTENT`). 나머지 키 이름은 각 묶음이 정해 자기 `docs/api/<묶음>.md` 에 적는다.

```tsx
import { useContent } from '@/data/content'
import { putImage, resetContent, setContent } from '@/data/edit'
import { useImageSrc } from '@/data/images'
import { BANNER } from './content' // 그 묶음 content.ts 의 기본값({ src, label })

const banner = useContent('friends.banner', BANNER)
const src = useImageSrc(banner.src) // '/assets/…' 는 그대로, 'img:…' 는 고른 사진
await setContent('friends.banner', { ...BANNER, src: await putImage(file) }) // 사진 바꾸기
await resetContent('friends.banner') // 기본값으로
```

## E4. 사진 (`@/data/images`)

| 이름 | 하는 일 |
|---|---|
| `putImage(blob) → 'img:<id>'` | 긴 변을 1280px 로 줄여(작으면 원본 그대로, 휴대폰 사진의 회전 값 반영, PNG 는 PNG·그 밖은 JPEG 품질 0.9) images 표에 넣고 참조를 돌려준다. 열 수 없는 파일이면 `Error('사진을 열 수 없습니다(지원하지 않는 형식)')` |
| `useImageSrc(ref?)` | `<img src>` 에 넣을 주소. `'img:<id>'` → object URL(같은 사진은 한 주소, 아무도 쓰지 않으면 5초 뒤 걷는다). 그 밖의 문자열(`/assets/…`, `data:`)은 그대로. 없으면 `undefined` |
| `getImageSize(ref)` | 저장한 사진의 크기 `{ width, height }`(사진 메시지·게시물 사진의 비율). 모르면 `undefined` |
| `deleteImage(ref)` | 사진을 지운다 |
| `isImageRef(v)` · `imageIdOf(ref)` · `imageRefOf(id)` · `fitWithin(w, h, max?)` · `MAX_IMAGE_SIDE` | 보조 |
| `pruneUnusedImages()` | 아무 데서도 참조하지 않는 사진을 지운다. 앱을 열 때 한 번(`prepareData`). 화면은 부르지 않는다 |

- **읽는 동안·지워진 사진**: `useImageSrc` 가 `undefined` 를 준다. 그 자리는 그리지 않는다(대신 그릴 그림은 기준에 없다). 데이터 속 참조는 남는다.
- 사진 참조는 어디든 같은 꼴이다: `AvatarSpec`(`{ kind: 'image', src: 'img:…' }` — 그리는 것은 공용 Avatar, EDITING 2.3), `Message.image.src`, `PostPhoto.src`, 화면 내용 값 속.
- 편집 시트에서 사진을 고르고 저장하지 않으면 그 사진은 다음에 앱을 열 때 지워진다(참조가 없으므로). 개발 서버에서 탭 두 개를 띄워 한쪽에서 고르는 중에 다른 탭을 새로 열면 고르는 중인 사진이 지워질 수 있다(APK 는 창이 하나라 해당 없음).

```tsx
import { addMessage, getImageSize, putImage } from '@/data/edit'
import { useImageSrc } from '@/data/images'

const file = await pickImage() // edit-core
if (file) {
  const ref = await putImage(file)
  const size = (await getImageSize(ref)) ?? { width: 1, height: 1 }
  await addMessage({ roomId, senderId, kind: 'image', image: { ...size, src: ref } })
}

// 그리기: src 가 없으면 지금처럼 자리만
const src = useImageSrc(message.image?.src)
```

## E5. 읽음 숫자 (`@/data/readCount`)

EDITING 1절 "읽음 숫자"의 자동 규칙. 말풍선 옆에 그리는 것은 근거가 있을 때만 화면이 한다(EDITING 1절).

| 경우 | 숫자 |
|---|---|
| `unreadOverride` 가 있으면 | 그 값(메시지마다 직접 정한 값) |
| 안내 문구(`kind: 'system'`) · 채널 방 | 0 |
| 1:1 방, 내 메시지 | 상대가 그 뒤에 말했으면 0, 아니면 1 |
| 1:1 방, 상대 메시지 | 0(내가 보고 있다) |
| 단톡방·팀채팅 | 그 메시지 뒤에 아무 말도 하지 않은 참여자 수(나·보낸 사람 제외). 참여자 = `room.members` → 없으면 `memberCount - 1`(나 빼고)명 중 뒤에 말한 사람을 뺀 수 → 둘 다 없으면 이 방에서 말한 적 있는 사람 |

- "그 뒤"는 보이는 순서(시각, 같으면 번호)다. 안내 문구는 말한 것으로 세지 않는다. 0 보다 작아지지 않는다.
- 예시 데이터의 메시지는 모두 `unreadOverride: 0`(기준 화면은 모두 읽힌 상태 — 지금 화면과 같다).
- 한 방 전체를 그릴 때는 `unreadCountsOf(messages, room)` 을 한 번 부른다(메시지마다 `unreadCountOf` 를 부르면 메시지 수의 제곱만큼 돈다). 저장소에서 다시 읽은 사본도 번호(id)로 같은 메시지로 본다.

```tsx
import { unreadCountsOf } from '@/data/readCount'

const counts = useMemo(() => (room ? unreadCountsOf(messages, room) : undefined), [messages, room])
const n = counts?.get(message) ?? 0 // 0 이면 그리지 않는다
```

## E6. 처음 열 때 (`@/data/bootstrap`)

main.tsx 가 첫 화면 전에 `await prepareData()` 한다(예전과 같다). 하는 일, 순서대로:

1. 저장된 시계 상태를 되살린다(예시 데이터를 심을 때 시계의 '지금'을 쓰므로 먼저).
2. 시작 규칙(아래 표)으로 저장소를 그대로 두거나 다시 만든다 — 읽기·정하기·쓰기를 한 트랜잭션에서(탭 두 개가 동시에 열려도 안전).
3. 아무 데서도 쓰지 않는 사진을 지운다.
4. 화면 내용 덮어쓰기를 메모리에 읽는다.
5. 안 읽은 수 합을 읽어 둔다(`getUnreadTotalSnapshot()`, 예전과 같다).
6. 시계를 바꾸면 저장하기 시작한다. 개발 모드면 `window.__talkEdit` 를 연다.

데이터 종류(settings `dataset`): `'empty'` 빈 계정 · `'sample'` 예시 데이터 · `'user'` 사용자가 한 번이라도 고친 데이터(편집 쓰기 함수, 보낸 메시지, 백업 가져오기). `useDataset()` 으로 읽는다(편집 메뉴 표시용).

| 저장소 \ 여는 곳 | 배포 빌드(APK) | 개발 서버 | 개발 `?seed=empty` | 개발 `?seed=sample` | 개발 `?reseed` |
|---|---|---|---|---|---|
| 비어 있음 | 빈 계정 | 예시 데이터 | 빈 계정 | 예시 데이터 | 예시 데이터 |
| 예시 데이터(같은 판) | 그대로 | 그대로 | 빈 계정 | 그대로 | 다시 심기 |
| 예시 데이터(옛 판) | 다시 심기(저장된 상태로) | 다시 심기 | 빈 계정 | 다시 심기 | 다시 심기 |
| 예시 데이터(같은 판, 다른 `seedState`) | 그대로(플래그를 보지 않는다) | 다시 심기 | 빈 계정 | 다시 심기 | 다시 심기 |
| 빈 계정 | 그대로 | 그대로 | 그대로 | 예시 데이터 | 예시 데이터 |
| 사용자 데이터 | **그대로** | **그대로** | 빈 계정 | 예시 데이터 | 예시 데이터 |

- 판 = `SEED_VERSION` + 예시 데이터의 상태(플래그 `seedState`). 배포 빌드는 주소 값·플래그를 모두 무시한다(빌드 결과에도 `__talkEdit`·`__talkDb` 가 없다).
- 사용자 데이터를 지우는 것은 개발 서버에서 주소(`seed=`, `reseed`)로 직접 요청했을 때뿐이다. 그래서 `?seed=empty` 주소로 연 채 고친 뒤 새로 고침하면 다시 빈 계정이 된다(주소에 남아 있으므로).
- 편집 단계 전의 저장소(데이터 종류가 없고 meta `seed` 만 있음)는 예시 데이터로 보고 종류를 적어 둔다.
- 빈 계정을 만들면 시계도 실제 시각으로 돌아간다.
- 캡처: `node tools/shot.mjs <주소> out.png --empty`(주소에 `seed=empty` 를 붙인다), `node tools/check.mjs <묶음> --empty`(출력은 `compare/<묶음>/empty/`, 기준과의 비교 숫자는 뜻이 없다). 주지 않으면 아무것도 붙이지 않는다 → 지금처럼 예시 데이터.
- 시험용으로 규칙만 따로: `planStart(store, request)`(순수 함수), `applyStartRules(request)`, `readStartRequest()`.

## E7. 백업 (`@/data/backup`)

| 이름 | 하는 일 |
|---|---|
| `exportBackup() → Blob` | JSON 파일 하나(`application/json`): `{ format: 'talk-clone-backup', version: 1, exportedAt, tables: { 표 이름: 줄[] } }`. 모든 표(설정·시계·화면 내용 포함)를 넣고, 사진은 `{ id, dataUrl, width?, height?, createdAt }` 로 바꿔 넣는다 |
| `importBackup(file)` | 파일을 끝까지 확인한 뒤 저장소 전체를 바꾼다(지금 내용은 사라진다). 데이터 종류 `'user'`, 시계는 백업에 든 상태로 |
| `BackupError` | 틀린 파일이면 `importBackup` 이 던진다. **이때 저장소는 그대로다.** `message` 는 사용자에게 그대로 보여 줄 수 있는 한국어 |
| `BACKUP_FORMAT` · `BACKUP_VERSION` | `'talk-clone-backup'` · `1` |

확인하는 것: JSON 인지(빈 파일 포함), `format`, `version`(정수 1 이상, 이 앱이 아는 판 이하 — 더 새 판은 거절), `tables` 의 표 이름(모르는 표는 거절), 줄 모양과 기본 키, 한 표 안에서 같은 기본 키가 두 번 나오지 않는지, 내 프로필이 하나이고 id 가 `'me'` 인지, 사진의 data URL(`data:<형식>[;덧붙임];base64,…` — 형식 뒤 `;charset=…` 같은 덧붙임도 받는다).
넣는 도중에 실패해도(저장소 오류 등) 지우기·넣기가 한 트랜잭션이라 저장소와 시계는 그대로다(`editFailure.test.ts`).

```ts
import { BackupError, exportBackup, importBackup } from '@/data/edit'

const blob = await exportBackup() // 내려받기·공유는 편집 메뉴(edit-core)가 한다
try {
  await importBackup(file)
} catch (e) {
  if (!(e instanceof BackupError)) throw e
  // e.message 를 알림으로 보여 준다
}
```

## E8. 개발용 손잡이 `window.__talkEdit`

개발 모드(`import.meta.env.DEV`)에서만 `window.__talkEdit` 에 E2 의 함수 전부와 `clock: { now, getClockState, setClockState, setClockTo, bumpClock }` 이 있다.
형 선언은 `data/edit/index.ts` 의 `declare global`. `--eval` 은 Promise 를 기다리므로 async 함수를 그대로 써도 된다. 캡처는 늘 빈 브라우저 저장소에서 시작하므로 바꾼 값은 그 캡처에서만 보인다.

```sh
# 빈 계정 → 친구·1:1 방·메시지 둘(나, 상대) → 상대 메시지 시각을 어제로 → 채팅 목록 미리보기가 내 글("오늘 저녁 뭐 먹어?", 오후 7:03)로 바뀐다(2026-12-10 확인)
node tools/shot.mjs chats out.png --empty --eval "(async () => { const e = window.__talkEdit; const f = await e.addFriend({ name: '테스트 친구', avatar: { kind: 'default', tone: 'blue' } }); await e.createRoom({ kind: 'direct', friendId: f, id: 'demo' }); await e.addMessage({ roomId: 'demo', senderId: 'me', kind: 'text', text: '오늘 저녁 뭐 먹어?', createdAt: e.clock.now() - 5 * 60000 }); window.__demoReply = await e.addMessage({ roomId: 'demo', senderId: f, kind: 'text', text: '김치찌개 어때' }) })()" --wait 300 --eval "window.__talkEdit.updateMessage(window.__demoReply, { createdAt: Date.parse('2026-12-08T21:30:00+09:00') })" --wait 400

# 예시 데이터에서 값 하나 바꿔 보기(배지 7, 합 131)
node tools/shot.mjs chats out.png --eval "window.__talkEdit.updateRoom('library', { unreadCount: 7 })" --wait 300

# 시계를 하루 뒤로 멈추고 새로 고침 → 저장된 시계로 열려 오늘 글이 "어제"로
node tools/shot.mjs chats out.png --eval "window.__talkEdit.clock.setClockTo(Date.parse('2026-12-10T19:08:00+09:00'), false)" --wait 300 --eval "location.reload()" --wait 1200
```

## E9. 저장소 표 (Dexie 3판)

| 표 | 키 | 내용 |
|---|---|---|
| `settings` | `key` | `dataset`(데이터 종류), `clock`(시계 상태). 탭 배지 직접 값은 content 표(`chrome.tabBadges`)다 |
| `content` | `key` | 화면 내용 덮어쓰기(`<묶음>.<항목>` → 값) |
| `images` | `id` | `{ id, blob, width?, height?, createdAt }` |

그 밖의 표·색인은 그대로다(`me`, `friends`, `rooms`, `messages`, `posts`, `recentSearches`, `meta`). 판을 올려도 있던 데이터는 남는다.

## E10. 정한 것(편집 단계)

| 주제 | 정한 것 | 이유 |
|---|---|---|
| 빈 계정의 나 | 이름 `나`, 민트 기본 그림, 상태 메시지 없음, 카톡 아이디 `''`, 전화번호·이메일 `''`(설정 화면의 두 줄이 빈 글 — 예시 계정 값이 보이지 않게, 2026-12-11 후속) | EDITING 1절. 색은 예시 데이터의 나와 같게(근거가 없어 정한 값) |
| 그림 없이 만든 방 | 파랑 기본 그림 | 근거가 없어 정한 값(일반 방 상대 `하늘` 과 같은 색) |
| 새 id | `<종류>-<무작위 8자>` | 시계를 멈춰 두면 시각으로 만든 id 가 겹친다 |
| 안 읽은 수(목록 배지) | 메시지를 더해도 저절로 바뀌지 않는다. 방 시트에서 정한다. 평소의 `sendMessage` 는 예전처럼 0, 방에 들어가면 0 | EDITING 2.4 "room unreadCount 는 자동으로 바꾸지 않는다" |
| 보낸 메시지 | `sendMessage`(평소 모드)도 데이터 종류를 `'user'` 로 | 사용자가 쓴 글이 판 올림으로 사라지면 안 된다 |
| 예시 데이터 불러오기 | 시계를 바꾸지 않는다 | 예시 데이터는 지금 기준 상대 시각이라 어느 시각에서도 같은 표기 |
| 모두 지우기 | 설정(시계 포함)까지 지우고 시계는 실제 시각 | 빈 계정 = 처음 연 것과 같은 상태 |
| 안 쓰는 사진 | 앱을 열 때 지운다 | 프로필 사진을 바꿀 때마다 옛 사진이 쌓여 백업이 커진다 |
| 사진 줄이기 | PNG 는 PNG, 그 밖은 JPEG 0.9, 작으면 원본 그대로 | 투명 그림 보존. 0.9 는 눈으로 차이가 거의 없다 |
| 최근 검색어 순서 | 순서 = 검색한 시각이라 옮기면 시각을 다시 매긴다 | 읽기 훅(`useRecentSearches`)을 바꾸지 않으려고 |
| 화면 내용의 null | 늘 받는다(숨김) | `SEARCH_AD`·`PROMO_TOOLTIP` 의 형이 `X \| null` |
| 백업 판 | `version: 1`. 더 새 판은 거절, 옛 판은 받는다 | 앞으로 판이 바뀌면 옛 백업을 바꿔 읽는다 |
| 꼭 있어야 하는 칸 | 쓰기 함수가 비우기·`NaN` 을 `Error` 로 거절(E2) | 메시지 시각이 비면 색인에서 빠져 화면에서 사라지고, 다시 고칠 수도 지울 수도 없다 |
