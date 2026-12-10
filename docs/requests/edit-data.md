# edit-data 의 요청

편집 단계 데이터(docs/EDITING.md 2절)를 만들다가 다른 구역에 필요해 보인 것. 직접 고치지 않았다.
쓰는 법은 `docs/api/data.md` E1~E10, EDITING 과 다르게 한 것은 `docs/EDITING.md` 9절.

## 1. chats·feed·search: 시각 표기에 `useNow()` 값을 넘기기 — feed 몫 처리됨(2026-12-10, FeedPanel 이 useNow() 를 한 번 받아 게시물마다 넘김) — search 몫 처리됨(2026-12-10, RoomResults·MessageResults 카드가 useNow() 를 한 번 받아 줄에 넘김, 시계를 12월 7일 23:00 으로 옮기면 "12월 7일" → "오후 9:30" 바로 바뀜) — chats 몫 처리됨(2026-12-10, ChatList 가 useNow() 를 한 번 받아 줄에 넘김(ChatRow 의 formatListTime(ts, now)), 시계를 하루 뒤로 → 다시 열지 않아도 "오후 2:03" → "어제", "어제" → "12월 8일")

- 무엇을: 아래 네 곳에서 `const now = useNow()`(`@/lib/clock`)를 받아 `formatListTime(ts, now)`·`formatPostTime(ts, now)` 로 넘긴다.
  - `screens/chats/ChatRow.tsx` 72줄 `formatListTime(room.lastMessageAt)`
  - `screens/feed/PostCard.tsx` 30줄 `formatPostTime(post.createdAt)`
  - `screens/search/MessageResults.tsx` 97줄 `formatListTime(message.createdAt)`
  - `screens/search/RoomResults.tsx` 64줄 `formatListTime(room.lastMessageAt)`
  (2026-12-10 01:15 검색. 화면에 `Date.now()`·인자 없는 `new Date()` 는 없었다.)
- 왜: 인자를 주지 않아도 시계(`now()`)를 쓰지만, 그 줄이 다시 그려질 때만 계산된다. 편집 메뉴에서 시계를 하루 뒤로 맞추거나 자정이 지나도 목록이 그대로 있으면 "오후 2:03" 이 "어제" 로 바뀌지 않는다(확인: 채팅 탭을 연 채 `--eval "window.__talkEdit.clock.setClockTo(…)"` → 표기 그대로, 새로 고침하면 바뀜). `useNow()` 는 30초마다, 그리고 시계를 바꾸면 바로 다시 그린다.
- 평소 모드 픽셀: 바뀌지 않는다(시계가 실제 시각이면 `now()` = `Date.now()` — `lib/clock.test.ts`).
- 줄이 많으면: 줄마다 `useNow()` 를 부르면 줄마다 30초 타이머가 생긴다. 목록 부품에서 한 번 받아 줄에 넘기면 된다.
- 말풍선 시각·날짜 구분선·날짜 칩(`formatClock`, `formatDateDivider`, `formatDateChip`, `isSameDay`)은 메시지 시각만 쓰므로 그대로다.
- 아직 그대로다(2026-12-10 02:02, verify-edit-data 가 실제 Edge 로 확인): 채팅 탭에서 시계를 첫 줄 방의 마지막 메시지 1분 뒤 → 사흘 뒤로 옮겨도 `오전 2:02` 그대로, 다른 탭에 갔다 오면 `12월 10일`.

## 2. room: 읽음 숫자는 `unreadCountsOf` 로 — 처리됨(2026-12-10, room-fix: 자료 조사(docs/research/edit-research.md)가 "그리지 않기"로 정해 그리지 않는다. 화면 코드에서 `unreadCountOf`·`unreadCountsOf` 를 부르는 곳은 없다(`readCount.test.ts` 만) — 데이터 규칙만 있음. 그리게 되면 이 항목대로 방마다 한 번)

- 무엇을: 말풍선 옆 읽음 숫자를 그리게 되면(EDITING 1절: 모양의 근거가 있을 때만) `unreadCountsOf(messages, room)`(`@/data/readCount`)을 방마다 한 번 불러 `get(message)` 로 읽는다. 메시지마다 `unreadCountOf` 를 부르지 않는다(메시지 수의 제곱).
- 예시 데이터의 메시지는 모두 `unreadOverride: 0` 이라 지금 화면 그대로다. 편집에서 만든 대화만 1 등이 나온다.

## 3. 총괄: `SEED_VERSION` 을 다음에 올릴 때 — 해결(총괄이 5 로 올림, EDITING 10절 01:35)

- `seed/index.ts` 의 `toMessage` 가 모든 예시 메시지에 `unreadOverride: 0` 을 넣게 바꿨다. 판은 올리지 않았다(총괄이 올린다고 들음).
- 지금 그리는 화면이 없어 보이는 차이는 없다. 이미 심긴 개발 브라우저에는 이 값이 없으므로, 2번을 그리기 전에 판을 올리거나 `?reseed` 로 다시 심는다. 캡처·테스트는 늘 새로 심으므로 상관없다.

## 4. 총괄: `data/seed.test.ts` 의 채팅 목록 표 — 해결(2026-12-10 01:58 `npm --prefix app run test` 모두 통과)

- 2026-12-10 01:04 `npm --prefix app run test` 에서 1건 실패: "명세 4절의 이름·미리보기" — `direct-b` 미리보기를 `넵` 으로 기다리는데 지금 더미는 `오`(`seed/chats.ts` 00:38 수정, verify-chats 가 새로 지은 문장). 같은 줄의 `team-1`·`direct-c`·`teacher-b` 도 바뀌었다고 파일 머리에 적혀 있다.
- 편집 단계 코드와는 상관없다(EDITING 10절에 "chats·search 더미가 바뀐 만큼 seed.test 맞추기"가 총괄 할 일로 있어 손대지 않았다).
