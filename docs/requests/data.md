# data 의 요청

데이터 층(`app/src/data/**`, `lib/time.ts`, `lib/hangul.ts`)을 2차로 고치면서(알림톡·오픈채팅 빼기, 명세 4절 더미, 담당 묶음별 파일)
다른 구역에 필요해 보인 것과, 다른 구역이 data 에 한 요청의 답. 남의 구역 파일은 고치지 않았다.
쓰는 법은 `docs/api/data.md`, 더미 파일의 담당은 그 문서 맨 끝 "더미 파일 담당".

## 1. 총괄: ARCHITECTURE.md 의 지난 내용 — 처리됨(총괄, 2026-12-09 23:40)

- 4.3절(92행 부근) "더미 데이터는 영역별 파일로 나눈다(`data/seed/friends.ts`, `data/seed/rooms.ts`, `data/seed/messages.ts` …)":
  `rooms.ts`·`messages.ts` 는 없어졌다. 지금은 담당 묶음별 파일 `friends.ts`(friends) · `chats.ts`(chats) · `room.ts`(room) · `feed.ts`(feed) · `search.ts`(search) · `friend-add.ts`(friend-add)와
  data 가 맡는 공용 파일(`index.ts`, `ids.ts`, `shapes.ts`, `me.ts`, `random.ts`, `when.ts`, `avatars.ts`)이다.
- 5절 표의 `room-open` 줄("오픈채팅방(open-1·open-2)…")과 8절 방 id 표의 `open-1`, `open-2` 줄: 오픈채팅을 만들지 않게 되어(사용자 결정) 데이터에 그 방이 없다.
- 그 사이에는: 문서만 다르고 동작에는 영향이 없다(검수 도구가 `chat/open-1` 을 열면 없는 방이다).

## 1-1. friends · 총괄(measure-friends): 정렬 "더미 예"의 마지막 이름 — 처리됨(총괄이 두 문서 모두 바꿈)

- 무엇을: `docs/spec/friends.md` 236행과 `docs/requests/measure-friends.md` 6번의 정렬 더미 예(`ㄱ.나` → … → `가람` → ?) 마지막 2자 이름을 새 더미로(지금 값은 `가빈`).
- 왜: 그 이름이 기준 친구 목록 7번 줄의 이름과 같다(COMMON 1.2). 데이터·`lib/hangul.ts` 주석·`docs/api/data.md` 는 새 더미로 바뀌었다(지금 `가빈`). 이 요청서에는 그 이름을 옮기지 않았다.

## 2. 총괄: 채팅 목록 20번 줄(`teacher-a`)의 안 읽은 수 — 결정됨·처리됨

- 결정(총괄, 2026-12-09): 기준을 따른다. `teacher-a` 0, `extra-10` 5 → 6(합 72, 하단 배지 124/128 그대로), `seed.test.ts` 목록 표도 0, SEED_VERSION 3. 테스트 85개 통과.

- 부딪히는 것: chats 요청 5번(기준 video1 t077·t078 에 배지가 없음 → 1 을 0 으로, `extra-*` 합 71 → 72 로 124 유지)과
  이번 data 작업 지시("`seed.test.ts` 의 목록 표는 맨 위 줄만 바뀐다").
- 한 것: 지시대로 1 로 두었다. 그래서 겹침 검사 `chats-scrolled` 에 그 배지 자리(약 35 x 35)가 차이로 남는다.
- 정해지면: chats 가 `seed/chats.ts` 의 `teacher-a` 를 `unread: 0`, `extra-*` 중 한 방을 +1 로 고치고(이제 chats 담당 파일),
  data 가 `data/seed.test.ts` 목록 표의 `teacher-a` 줄을 0 으로 고친다.

## 3. chrome: 앱을 켠 첫 프레임부터 맞는 채팅 배지 — 처리됨(chrome 요청 3번의 답)

- `getUnreadTotalSnapshot()` (`@/data/bootstrap`): `prepareData()` 가 끝날 때 읽어 둔 안 읽은 수 합(`number | undefined`). `useUnreadTotal()` 과 같은 규칙이다.
- 오픈채팅이 없어져 그 규칙은 "모든 방의 안 읽은 수 합"이다. 지금 탭 배지(25)·더보기 빨간 점은 데이터에서 계산하지 않는다(화면 틀의 기본값 그대로).

## 4. room: 요청 1·2번 — 처리됨

- 1번: `useRoomOrNull(id)` 를 더했다(`@/data/hooks`). 읽는 중 `undefined`, 없는 방 `null`. `useRoom` 의 뜻은 그대로다(있는 훅의 뜻을 바꾸지 말라는 지시).
  `screens/room/useRoomLookup.ts` 를 이것으로 바꿀 수 있다.
- 2번: `seed/room.ts` 를 요청의 배열 그대로 바꿨다(넣기 전에 기준 화면 video2 와 문장마다 대조함). `seed.test.ts` 의 글자 수 검사도 요청 표의 값이다.
  `node tools/check.mjs room`(2026-12-09 23:18): bottom 2.59% · mid 2.57% · fastscroll 4.98% · reply 2.59% · keyboard 3.89% · empty 1.29%.
- 이제 `seed/room.ts` 는 room 담당이다. `SEED_VERSION` 은 data 가 올리므로 바꾸면 알려 달라.

## 5. search: 검색 "남" 데이터는 준비됨 — 명세 4절 표를 데이터 값으로 맞춰 주세요 — 처리됨(2026-12-10, data: search 명세 4절 표가 데이터 값과 같음을 확인)

- 지금 `/search` 는 "통합 검색 (준비 중)" 자리표시라 `node tools/check.mjs search` 의 7개가 모두 `[data-testid=search-input]` 을 못 찾아 실패한다(데이터와 무관).
- `useSearch('남')`(`@/data/search`):
  - `rooms`: 하나머니 1개(제목에는 "남"이 없고 마지막 메시지 셋째 줄 `남은 포인트를 확인해 보세요.` 로 맞는다).
  - `friends`: 22명(카드의 "+18"). 이름 순 첫 넷 = `가은솔 남매네 반찬` · `박남희` · `이남규` · `정남이네꽃집`.
  - `messages`: 4개(넷째가 있어 "더보기"가 맞다) + `messageRooms`(메시지의 방, 결과 줄의 방 이름·그림용).
    0 = 12월 7일 일반 방(`하늘`)의 **내 글** `오늘 남산 산책 사진 정리해서 보내 줄게요` → 1 = 12월 7일 버거킹 광고 → 2 = 12월 4일 일반 방 상대 글 → 3 = 12월 4일 하나머니.
- `useRecentSearches()`: `날씨` · `주말여행` · `맛집 추천` · `영화관`(명세 그대로).
- 명세 4절 표와 다른 점(명세를 고쳐 주세요):
  - 친구 이름 1: 명세의 별명 대신 `가은솔 남매네 반찬`. 친구 목록 8번과 같은 사람이다 — 기준에서도 목록 8번 친구가 검색 친구 1번이다(꼴: 6자 이상, 말줄임).
  - 친구 이름 2·3: 이름 순이라 `박남희` → `이남규` 순서다(명세는 반대).
  - 메시지 0: 보낸 사람은 **나**(`홍길동`, 3자)다. 기준의 0번 줄 이름이 "나"의 이름과 같다(기준 friends.jpg 상단바와 대조). 명세의 2자 이름은 쓰지 않았다.
  - 메시지 2: 문장은 `다가오는 연말 휴가때는 남쪽 바닷가에서 며칠 쉬다 오는 거 어때요?`(앞을 "…"로 잘라 그리면 `…연말 휴가때는 남쪽 바닷가에서…`). 명세가 처음 적은 문장은 기준과 너무 가까워 쓰지 않았다.
- 미확인: 기준의 메시지 0번 줄 그림은 파랑 기본 그림인데 "나"의 그림은 민트다. 결과 줄에 내 메시지의 그림으로 무엇을 그릴지는 검색 화면이 정할 것.
- 바뀜(2026-12-10, cleanup — docs/requests/search.md 2): 위 메시지 0 의 보낸 사람을 나에서 일반 방 상대(`하늘`, 파랑 기본 그림)로 바꿨다(글·시각·방 그대로, `SEED_VERSION` 7).
  위 두 줄(0 = 내 글, 보낸 사람은 나)은 그때의 기록이다. 지금 값은 docs/api/data.md 12절 "검색 "남" 메시지".

## 5-1. chats: 명세 4절 표의 세 값을 데이터 값으로 — 개인정보 점검으로 바꿈 — 처리됨(총괄이 명세 표를 고침)

- 바꾼 것(`seed/chats.ts`, 2026-12-09 23:25):
  | 줄 | 지금 데이터 |
  |---|---|
  | 9번 `team-1` 이름 | (옛 값. 2차 개인정보 재점검에서 기준 모임 이름의 짜임을 따른다고 지적되어 다시 지었다 — 지금 `배드민턴 번개`, 아래 8번. 옛 값은 다시 적지 않는다) |
  | 26번 `team-2` 이름·미리보기 | `[주말 풋살 축구 동호회 연락방]` / `구장 예약했어요` — 이름은 길어서 말줄임되는 것이 같다 |
  | 27번 `iwinv` 미리보기 둘째 줄 | `3,300원이 결제되었습니다.`(금액만 바꿈) |
- 왜: 기준 화면과 대조해 보니 두 팀채팅 방의 더미가 기준 모임 이름의 짜임·낱말·성격을 그대로 따르고 있었고, 금액은 기준 값과 같았다(COMMON 1.2: 기준을 고쳐 쓰지 않는다). 기준 값은 여기 옮기지 않았다.
- 확인: `node tools/check.mjs chats` 의 8개 결과가 바꾸기 전과 소수 둘째 자리까지 같다(chats-top 3.42% · chats-scrolled 6.23% · chats-unread 4.46% …).
- 부탁: 명세 4절 표(9·26번 줄 이름, 26·27번 줄 미리보기)를 위 값으로 고쳐 주세요. 줄 번호는 명세 2.4절 표의 번호(광고 줄 포함)다.

## 6. friends · chats · feed · friend-add: 확인만 — 처리됨(2026-12-10, data: 다시 확인. 번호 친구 이름은 8번의 새 값으로 고침)

- friends 요청 1번, chats 요청 1~3번, feed 요청 1번, friend-add 요청 2번은 데이터에 들어가 있다(각 요청서에 "처리됨"으로 적혀 있음).
- friend-add: 번호 `01000000001` = 보라 `차은비`, `01000000002` = 파랑 `한유진` = 빈 방(`empty`)의 상대. 빈 방 이름도 `한유진`(2차 개인정보 재점검에서 다시 지은 값, 아래 8번).
- feed: `post-5` 의 사진 3장·좋아요 7·댓글 0 은 영상에 없는 임시 값이다(미확인).

## 7. 모든 화면 담당: 더미를 고치는 법(이번부터) — 처리됨(2026-12-10, data: 확인 — 지금도 docs/api/data.md "더미 파일 담당" 그대로)

- `docs/api/data.md` 맨 끝 "더미 파일 담당" 표의 자기 파일만 고친다. 한 파일에 담당은 하나다.
- `SEED_VERSION`(`seed/index.ts`)과 `data/seed.test.ts` 는 data 담당이다. 더미를 바꿨으면 `docs/requests/<담당>.md` 에 무엇을 바꿨는지 적어 data 에 알린다.
  캡처·테스트는 늘 빈 저장소에서 시작하므로 판 번호를 기다리지 않아도 바뀐 더미가 바로 보인다(이미 심긴 브라우저는 주소 뒤 `?reseed`).
- 여러 파일에 걸린 값(바꾸면 함께 봐야 하는 것)은 그 절의 "서로 걸린 값"에 적었다.
- `measure-room` 요청 1번("내가 공감했는지")은 두지 않기로 했다(근거 없음, 총괄 지시).

## 8. 모든 화면 담당(friends·chats·friend-add·search·room): 2차 개인정보 재점검으로 더미를 다시 지었다 — 처리됨(2026-12-10, data: 더미·seed.test·명세 4절·SEED_VERSION 6)

- 무엇을: 점검(docs/audit/before-edit.json, from `audit-privacy-2`)이 기준 이름의 짜임(기호 배열·머리 글자·호칭·괄호·이름 속 번호 꼴·같은 갈래의 태그)이나 같은 줄의 글자를 따른다고 짚은 더미를 다시 지었다. 바꾼 자리와 새 값(옛 값은 적지 않는다):
  - `seed/friends.ts`: 목록 1번 `ㄱ`, 4번 `ㄱ우체국옆세탁소` / 'ㅇ' 칸 3번 `ㅇㄱ`, 5~8번 `ㅇㅂ`·`ㅇㅅ`·`ㅇㅈ`·`ㅇㅎ`, 11번 `아주 작은 서점`(1·2번 `ㅇ` 은 정렬상 다른 값이 없어 그대로).
  - `seed/chats.ts`: 1:1 상대 `윤재민`(direct-a)·`민서 엄마`(teacher-a)·`피아노 학원`(teacher-b), `group-club` 이름 `주말 보드게임 모임`, `team-1` 이름 `배드민턴 번개`.
  - `seed/friend-add.ts`: 번호 친구 `차은비`(01000000001, 보라)·`한유진`(01000000002, 파랑 = 빈 방 `empty` 이름).
  - `screens/search/content.ts` `FIXED_RESULTS.profiles`: 0 태그 `남`·`여행` / 1 `빵순이`, `남`·`자전거` / 2 태그 `남`·`캠핑` / 3 `남산 국숫집`, `비 오는 날엔 역시 국수지`, `남`·`산책`.
  - `tools/specs/friend-add.json`: 이름 칸에 치는 글자 `하`(기준 영상에서 친 적 없는 음절).
- 지킨 것: 정렬 자리(목록 맨 위 9줄·'ㅇ' 칸 12줄, 생성 이름이 끼어들지 않음)·그림 색 순서, 검사가 가린 칸 안에 드는 길이(이름 칸은 모두 가려져 있다), 검색 프로필 4개·줄마다 `남` 태그·상태 메시지가 있는 줄. 테스트(`seed.test.ts`·`store.test.ts`)도 새 값으로.
- 명세 4절(friends·chats·search·friend-add)의 "기준의 형태" 칸은 글자 수·줄 수(필요하면 잉크 폭)만 남기고 기호 배열·글자 조각을 지웠다. 더미 쪽 조건(정렬·가린 칸)은 표 아래에 적었다.
- 각 묶음이 할 것: 자기 명세의 4절 밖에 같은 꼴 설명이 남은 곳(room 명세 1.1·4절, friend-add 명세 1.7, chats 명세 2.4)은 각 요청서(room.md·friend-add.md·chats.md)에 적었다. 요청서 기록에 남은 옛 값(friends.md 5번)은 friends.md 에 적었다.
- 생성 이름 하나가 기준의 다른 자리 이름과 우연히 같았던 것(점검 byPkg.data)은 우연으로 받아들였다(docs/api/data.md 12절).

## 9. edit-fix: 편집 시트가 `@/data/db` 를 직접 읽지 않게 — 읽기 함수 셋과 이모티콘 이름 목록 (2026-12-10)

- 무엇을(품질 점검 docs/audit/final-audit-quality-final.json 5·19번):
  1. `findDirectRoom(friendId): Promise<ChatRoom | undefined>` — `data/actions.ts` `openDirectRoom` 안의 찾기(friendId 색인 → kind 가 direct 인 첫 방)를 내보내 `openDirectRoom` 과 편집 방 시트(`components/edit/sheets/roomSheet.ts` 의 `findDirectRoom`·`createOrFindRoom`)가 함께 쓰게.
  2. `readRoomWithFriends(roomId): Promise<{ room; friends: Map<string, Friend> } | undefined>` — 방과 그 방에 걸린 친구(참여자 id + friendId). 지금 `roomSheet.ts` 의 `loadRoom` 과 같은 일.
  3. `readMessageWithPeople(id): Promise<{ message; me; friends } | undefined>` — 메시지와 나, 보낸 사람 친구. 지금 `screens/room/edit/messageSheet.ts` 의 `loadMessage` 와 같은 일.
  4. 이모티콘 이름 목록(`Message.emoticon` 의 값들, 지금 `sticker-1`·`big-emoji-1`)을 `data/emoticons.ts` 같은 자리로. 지금은 room 의 그림 표(`screens/room/emoticons.ts` 의 `EMOTICONS` 키)가 목록 노릇을 해서 chats 의 광고 시트가 room 을 가져온다(EDITING 9절 예외 기록).
- 왜: 화면·부품 가운데 db 를 직접 가져오는 곳이 이 두 편집 시트뿐이고, "친구마다 1:1 방은 하나" 찾기 규칙이 data 와 편집 시트 두 곳에 복사돼 있다. 이모티콘 이름은 메시지 데이터의 값이라 room 의 그림 표에 매달릴 까닭이 없다.
- 그 사이: edit-fix 는 지금 코드를 그대로 두었다(data 구역이라). 함수가 생기면 edit 쪽 두 시트의 `loadRoom`·`loadMessage`·`findDirectRoom` 을 그것으로 바꾸고 `@/data/db` 가져오기를 지운다(시트를 여는 겹침 막기 `openAfterLoad` 는 그대로 쓴다). 이모티콘 목록이 생기면 room·chats 의 시트가 그것을 쓴다.

## 10. edit-fix: `screens/friend-add/friendAddSheets.ts` 의 "기본값으로"를 공용 단추로 (2026-12-10)

- 무엇을: 27행 `resetTo` 와 45·65행 `{ label: '기본값으로', onPress: () => resetTo(…) }` 를 `resetContentAction(QR_CARD_KEY)`·`resetContentAction(COUNTRY_KEY)`(`@/components/edit/resetContentAction`)로 바꾸고 `resetTo` 를 지운다.
- 왜: 품질 점검 8번 — 다른 시트(chats·feed·friends·search·편집 메뉴 탭 배지)는 모두 이 함수로 바꿨다(성공 "기본값으로 되돌렸습니다", 실패는 오류 문구 알림으로 한 가지). 이 파일만 privacy-data 구역이라 손대지 않았다.
