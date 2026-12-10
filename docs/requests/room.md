# room 의 요청

채팅방 화면(`app/src/screens/room/`)을 만들다가 다른 구역에 필요해 보인 것. 직접 고치지 않았다.
근거 수치는 `docs/spec/room.md`, 겹침 결과는 `node tools/check.mjs room`.

## 1. data: `useRoom` 이 "읽는 중"과 "없는 방"을 나눠 주면 좋겠다 — 처리됨

- 처리됨(2026-12-09 확인): data 가 `useRoomOrNull(id)` 를 더했다. `RoomPage` 가 그것을 쓰고 `useRoomLookup.ts` 는 지웠다. 아래는 요청했던 내용의 기록.

- 무엇을: `useRoom(id)` 이 없는 방이면 `null`, 아직 읽는 중이면 `undefined` 를 주도록(또는 같은 뜻의 훅을 하나 더).
- 왜: 주소로 없는 방(`chat/<없는 id>`)에 들어오면 채팅 목록으로 바꿔 가야 한다(명세 3절). 지금 `useRoom` 은 둘 다 `undefined` 라 구별할 수 없다.
- 그 사이에는: `screens/room/useRoomLookup.ts` 가 `db.rooms.get(id)` 를 직접 읽어 `null` 을 만든다. 훅이 생기면 그것으로 바꾼다.

## 2. data: 일반 방(general) 어제 대화를 명세 4절의 새 더미로 — 처리됨(SEED_VERSION 만 남음)

- 처리됨(2026-12-09 확인): data 가 `seed/room.ts` 를 아래 더미로 바꾸고 `seed.test.ts` 의 글자 수 검사도 바꿨다(테스트 85개 통과). 겹침 검사(`node tools/check.mjs room`): bottom 2.59% · mid 2.57% · fastscroll 4.98% · reply 2.59% · keyboard 3.89% · empty 1.29%.
- 남은 것(2026-12-09 기록): 그때 `SEED_VERSION` 은 2 였다. 지금(2026-12-10)은 data 가 4 로 올렸다. 그 뒤의 바뀜은 3절.
- 아래는 요청했던 내용의 기록.

- 무엇을: `seed/room.ts` 의 `GENERAL`(어제 21:50~21:57, 21개)을 아래 배열로 바꾸고 `SEED_VERSION` 을 올린다. `seed.test.ts` 의 "일반 채팅방의 어제 대화" 중 **글자 수·줄 수** 검사는 아래 표의 값으로 바꾼다(흐름·공감·답장·사진·이모티콘 검사는 그대로 맞는다).
- 왜:
  - 명세 4절을 "글자 수" 대신 **앱 글꼴로 잰 글자 폭**으로 다시 정했다. 글자 수가 같아도 글자 구성이 다르면 말풍선 폭이 기준과 달라진다. 지금 더미는 9:54 아주 긴 글의 가장 긴 줄이 약 346 이라 말풍선이 483.5 에서 끝난다(기준 591.5, 폭 494). 9:50 긴 글도 같은 문제가 있다.
  - 아래 더미로 바꿔 넣고 찍어 본 결과(임시로 저장소에 넣어 찍음, 검사 명세는 지금 것): bottom 2.58% · mid 2.57% · fastscroll 4.98% · reply 2.59% · keyboard 3.31%. 지금 더미로는 2.80% · 3.72% · 6.12% · 2.81% · 4.05%.
  - 기준과 다른 이야기(선물받은 화분 키우기)로 새로 지었다. 기준의 대화와 같은 문장·같은 뜻의 문장은 없다(기준 화면과 하나씩 대조함).
- 그 사이에는: 검사 명세의 스크롤 거리(mid·fastscroll 2769)는 아래 더미 기준이라 지금 더미로는 mid·fastscroll 이 몇 u 어긋난다.

```ts
/** 오후 9:50 상대의 긴 글(22줄). 화면에서는 20줄까지만 보이고 "..."와 "전체보기"가 붙는다. 영상에 보이는 것은 15~20줄째 */
const CARE_GUIDE = [
  '화분 잘 받으셨다니 다행이에요 🌿',
  '처음 키우실 때 알아 두면 좋은 것들',
  '몇 가지 적어 둘게요.',
  '',
  '· 물은 겉흙이 바싹 말랐을 때 듬뿍',
  '· 받침에 고인 물은 바로 버리기',
  '· 햇빛은 오전 볕이 드는 창가',
  '· 에어컨 바람은 직접 닿지 않게',
  '· 잎에 먼지가 쌓이면 젖은 천으로',
  '',
  '새 잎이 나기 시작하면 한 달에 한 번',
  '영양제를 조금 섞어 주셔도 돼요.',
  '처음 한 달은 자리를 자주 옮기지',
  '않는 게 좋아요.',
  '그리고 하나 더!',
  '',
  '물을 너무 자주 주면 뿌리가 숨을 못 쉬어',
  '시들어요.',
  '손가락으로 흙을 눌러 보세요.',
  '마르면 그때 주세요.',
  '',
  '궁금한 건 언제든 물어보세요 :)',
].join('\n')

/** 오후 9:54 상대의 아주 긴 글(16줄, 접히지 않음) */
const REPOT_GUIDE = [
  '분갈이 준비물 챙기기',
  '',
  '✔️ 지금보다 한 치수 큰 화분',
  '✔️ 배양토와 마사토를 반반씩 섞은 흙',
  '✔️ 바닥 망과 굵은 돌 한 줌',
  '',
  '옮겨 심는 순서는 이렇게 하시면 돼요.',
  '1. 하루 전에 물을 듬뿍 주고',
  '2. 뿌리를 다치지 않게 살살 꺼낸 뒤',
  '3. 엉킨 뿌리는 손으로 살짝 풀어 주고',
  '4. 새 흙을 채운 뒤 가볍게 눌러 주면 끝!',
  '',
  '옮겨 심은 뒤에는 그늘에서 사흘쯤',
  '쉬게 해 주시고 물은 그 뒤에 주시면 돼요',
  '',
  '(사진은 나중에 보내 드릴게요)',
].join('\n')

/** 오후 9:55 내 답장이 인용하는 상대 글(바로 앞의 9:54 글) */
const QUOTED = '겨울에는 물을 한 번 덜 주세요.'

const GENERAL: MessageSeed[] = [
  { from: 'them', at: yesterday('21:50'), text: CARE_GUIDE },
  { from: 'me', at: yesterday('21:51'), text: '메모장에 적어 둘게요' },
  { from: 'me', at: yesterday('21:51'), text: '든든하네요ㅎ', reactions: [{ kind: 'heart', count: 1 }] },
  { from: 'me', at: yesterday('21:54'), text: '분갈이도 할게요' },
  { from: 'me', at: yesterday('21:54'), text: '3개' },
  { from: 'me', at: yesterday('21:54'), text: '베란다 창가에 나란히 둘게요.' },
  { from: 'them', at: yesterday('21:54'), text: REPOT_GUIDE },
  { from: 'them', at: yesterday('21:54'), text: '잘 안 되면 또 물어 보세요.' },
  { from: 'me', at: yesterday('21:54'), text: '네 주말에 해볼게요' },
  { from: 'them', at: yesterday('21:54'), text: QUOTED },
  { from: 'me', at: yesterday('21:55'), kind: 'emoticon', emoticon: 'big-emoji-1', replyTo: { senderName: PARTNER_NAME, text: QUOTED } },
  { from: 'me', at: yesterday('21:55'), kind: 'image', image: { width: 720, height: 1600 } },
  { from: 'them', at: yesterday('21:56'), text: '사진 보니까 새잎이 벌써 올라오네요\n이대로면 봄에는 꽃도 보겠어요.' },
  { from: 'me', at: yesterday('21:56'), text: '꽃까지 핀다니요' },
  { from: 'me', at: yesterday('21:56'), text: '꽃 색깔이 궁금하네요' },
  { from: 'me', at: yesterday('21:56'), text: '잎도 더 커질까요..' },
  { from: 'me', at: yesterday('21:57'), text: '열심히 키울게요!' },
  { from: 'me', at: yesterday('21:57'), text: '고마워요!!!' },
  { from: 'them', at: yesterday('21:57'), text: '보통은 봄에 연분홍 꽃이 피어요.\n날이 풀리면 해가 드는 창가로 옮겨 두면,\n꽃이 더 오래 간대요.' },
  { from: 'me', at: yesterday('21:57'), text: '와' },
  { from: 'them', at: yesterday('21:57'), kind: 'emoticon', emoticon: 'sticker-1', reactions: [{ kind: 'laugh', count: 1 }] },
]
```

`seed.test.ts` 의 글자 수 검사에 넣을 값(줄마다 `[...line].length`):

| 메시지(순서) | 값 |
|---|---|
| 0 (9:50 긴 글) | 22줄, 15~20줄째 `[9, 0, 23, 5, 16, 11]` |
| 1~5 | `[11]`, `[6]`, `[8]`, `[2]`, `[16]` |
| 6 (9:54 아주 긴 글) | 16줄 |
| 7~9 | `[16]`, `[10]`, `[18]` |
| 12 | `[19, 17]` |
| 13~17 | `[8]`, `[11]`, `[11]`, `[9]`, `[7]` |
| 18 | `[18, 23, 12]` |
| 19 | `[1]` |

- 줄은 모두 직접 나눴다(`\n`). 한 줄이 상대 말풍선 안(454.5)에 들어가게 쟀다(가장 긴 줄 452.6). 글자를 바꾸면 폭이 달라지니 바꿀 때는 room 에 알려 주세요.
- 이 방의 12월 4일·7일 메시지(`seed/search.ts`)는 그대로 둔다.

## 3. data: `SEED_VERSION` — 9:54 아주 긴 글을 다시 지었다(검증 2026-12-10) — 처리됨(총괄: SEED_VERSION 5)

- 무엇을: `seed/room.ts` 를 2026-12-10 00:31 에 바꿨다. 그 뒤에 판을 올리지 않았다면 다음에 판을 올릴 때(`docs/api/data.md` 5절은 data, COMMON 1.4 는 총괄이 마지막에 한 번) 이 바뀜도 들어가게 해 주세요. room 은 판을 올리지 않는다. 그 뒤에 이미 올렸다면(지금 4) 할 일 없음.
- 왜: 개인정보 점검에서 9:54 아주 긴 글(`REPOT_GUIDE`)이 기준 글의 짜임(꾸민 머리줄, 그림 문자 + "항목 : 값" 줄)을 따른 것으로 보여, 줄 수(16)와 가장 긴 줄(452.6)만 남기고 문장과 짜임을 새로 지었다(위 2절의 코드 블록도 지금 값으로 고쳐 둠). 판이 그대로면 이미 심긴 브라우저 저장소는 옛 글을 보여 준다.
- 화면 크기는 같다(16줄 559, 말풍선 폭 492). `seed.test.ts` 는 이 글의 줄 수(16)만 보므로 그대로 통과한다. 캡처·검사는 늘 빈 저장소에서 시작하므로 이미 새 글로 찍힌다.

## 4. data: 명세에 남은 빈 방 이름의 꼴 표기 (2차 개인정보 재점검, 2026-12-10) — 처리됨(2026-12-10, room-fix: 4절 표는 `[6자]`·더미 칸 그대로, 1.1 표와 1.7 머리의 105 는 "1.7 빈 방의 기준"으로 고침)

- 무엇을: `docs/spec/room.md` 에서 빈 방 이름의 꼴을 적은 곳을 글자 수만 남기게 고쳐 주세요(행 번호는 2026-12-10 03시 무렵).
  - 4절 표 "빈 방 이름" 줄(284행)의 "기준의 꼴" 칸: 기준 이름의 기호 배열을 적고 있다 → `[6자]` 처럼 글자 수만. 더미 값 칸은 "데이터 더미 그대로(지금 `한유진`)".
  - 1.1 표 "방 이름" 줄(48행)의 두 번째 잉크 시작 값(105)의 괄호 설명: 기준 빈 방 이름의 첫 글자 종류를 알려 준다 → "105(1.7 빈 방의 기준)" 처럼 장면으로. 1.7 머리(183행)의 "잉크 시작 x 105" 도 같은 값이다.
- 왜: 점검(docs/audit/before-edit.json byPkg.docs, from audit-privacy-2)이 명세의 "기준의 형태" 칸이 기호 배열·글자 조각을 적어 더미가 그 짜임을 따르게 됐다고 짚었다(room.md 280행으로 적혀 있던 줄). data 는 friends·chats·search·friend-add 명세 4절만 고쳤고 room 명세는 room 구역이라 고치지 않았다.
- 데이터는 이미 바뀌었다: 빈 방 상대(01000000002)의 이름이 `한유진`(3자)이 되었다(`seed/friend-add.ts`, SEED_VERSION 6). 잰 값(room-empty 캡처, 2026-12-10): 이름 잉크 x 107..188 — 가림 칸(100,86,130,38) 안. 한글로 시작해 잉크 시작이 기준(105)과 다르지만 가려진 자리다. `node tools/check.mjs room`(02:40): 6장 모두 편집 전 기준 값과 같다(2.48 · 2.55 · 4.99 · 2.29 · 3.21 · 1.29). room 코드·`seed/room.ts`·검사 명세에서 옛 이름을 쓰는 곳은 없었다(grep).

## 5. room: 명세 3절 "뒤로" 줄·7절에 방 나가기 전환 값을 적기 (app-nav, 2026-12-10) — 처리됨(2026-12-10, room: 3절 "뒤로" 줄에 잰 값·앱이 정한 0.2초 곡선과 docs/api/app.md "화면 전환 틀" 가리킴, 7절 미확인 줄 고침, `useRoomBack` 지우고 `useGoBack('/chats')`. 방 쪽 할 일 없음 확인)

- 무엇이: 방 나가기 전환을 앱 틀(`app/src/app/RouteStage.tsx`, 값과 근거 `app/src/app/routeTransitions.ts`)에 만들었다. `docs/spec/room.md` 3절 "뒤로" 줄은 아직 "검정 약 11% → 0%"·"대략 0.15~0.2초"만 적혀 있고, 7절에 "밑 목록이 얼마나 밀려 있다가 돌아오는지"가 미확인으로 남아 있다(명세는 room 구역).
- 잰 값(60장/초로 다시 뽑음, video1): 방 왼쪽 가장자리 71.870 0 → 71.886 296 → 71.905 390.5(71.905~72.002 같은 프레임 7장 = 녹화 멈춤) → 72.019 471 → 72.034 사라짐. 밑 화면 x = −0.25 × (720 − 방 가장자리), 검은 막 = 0.18 × (방이 덮은 비율).
- 앱이 정한 것: 0.2초, cubic-bezier(0, 0.6, 0.5, 1)(앞의 두 점에 맞춤, 앱에서 잰 값 15ms 285 · 31ms 386). 길이·뒤쪽 곡선은 미확인.
- 어떻게: 3절 "뒤로" 줄과 7절의 해당 미확인 줄을 위 값으로 고치고 `docs/api/app.md` "화면 전환 틀"을 가리킨다. 방 화면이 할 일은 없다(빠지는 방은 틀이 붙잡아 움직인다). `useRoomBack` 을 공용 `useGoBack('/chats')` 로 바꾸는 것은 docs/api/app.md "옮기는 법".

## 6. chats: 방 안에서 방 시트로 방을 지우면 채팅 목록이 기록 두 칸이 된다 (2026-12-10) — 처리됨(2026-12-10, verify-room: `RoomPage` 가 보던 방이 지워지면 시트·확인 창 칸이 다 빠진 뒤 한 칸 뒤로 → idx 0 의 /chats, 아래 "다시 보기" 통과. 방 시트는 고치지 않음)

- 본 것(예시 데이터, `node tools/shot.mjs` 로 `history.state.idx` 를 읽음): 채팅 목록(idx 0) → 방 줄 누름(idx 1, /chat/<id>) → 편집 모드 → 상단바 연필(`room-edit-pencil`) → 방 시트(idx 2, 같은 주소 — useBackDismiss) → "삭제" → 확인.
  끝난 뒤 /chats 의 **idx 1** 에 있다. 시스템 뒤로 한 번 → idx 0 의 /chats(같은 화면이라 아무 일도 안 일어난 것처럼 보임). 페이지 오류는 없고, 목록에서 그 방이 빠지고 "안읽음" 칩·하단 배지도 함께 줄었다.
- 까닭(코드를 읽고 짐작, 차례는 재지 않음): `RoomPage` 가 방이 없어지면 `navigate('/chats', { replace: true })` 로 시트 칸(idx 2)을 바꾸고, 시트가 닫히며 `navigate(-1)` 로 idx 1(/chat/<id>)에 가면 다시 /chats 로 바뀐다 → /chats 가 idx 0·1 두 칸.
- 바라는 것: 지운 뒤 들어오기 전의 칸(idx 0)으로. 방 시트에 지운 뒤 부를 함수가 필요하면 `components/edit/sheets/roomSheet.ts` 에 `onDeleted` 같은 선택 칸을 더해도 된다(chats 가 만든 파일, 뒤로 맞는 더하기 — 알려 주면 chats 가 하거나 room 이 더해도 됨). 사용법·주의는 docs/api/edit.md 12절.
- 다시 보기: `node tools/shot.mjs chats out.png --click "[data-testid=chats-row-direct-a] button" --wait 1200 --eval "window.__editMode.set(true)" --wait 400 --click "[data-testid=room-edit-pencil]" --wait 900 --click "[data-testid=edit-sheet-room-delete]" --wait 600 --click "[data-testid=edit-confirm-ok]" --wait 2000 --eval "if (history.state.idx !== 0) throw new Error('idx ' + history.state.idx)"` (지금은 "idx 1" 로 실패)
