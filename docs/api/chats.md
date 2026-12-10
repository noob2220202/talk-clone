# 채팅 탭(chats) 사용법

채팅 탭은 `/chats`(안읽음 보기 `/chats?filter=unread`), 새로운 채팅 시트는 `/chats/new` 다. 잰 값·근거는 `docs/spec/chats.md`, 편집 단계 설계는 `docs/EDITING.md`.
편집 부품 쓰는 법은 `docs/api/edit.md`(방 시트는 12절), 데이터 쓰기 함수·시계·화면 내용·사진은 `docs/api/data.md` E1~E4.

## 1. 파일 (`app/src/screens/chats/`)

| 파일 | 하는 일 |
|---|---|
| `ChatsTab.tsx` | 탭 틀(상단바·칩 줄·설정 팝오버·시트 자리) + 검사용 플래그 읽기. 편집 모드의 "+"(새 채팅방)도 여기 |
| `ChatList.tsx` | 본문: 광고 카드 + 방 줄들 + 목록 사이 광고 줄, 안읽음 거르기. `useNow()` 를 한 번 받아 줄에 넘김 |
| `ChatRow.tsx` | 방 줄 하나. 편집 모드에서 오른쪽 연필 → 방 시트 |
| `RoomPreview.tsx` | 미리보기(최대 2줄 말줄임, 이모티콘 줄 — 작은 그림은 화면 내용) |
| `AdCard.tsx` · `AdRow.tsx` | 맨 위 광고 카드 · 목록 사이 광고 줄(화면 내용). 편집 모드에서 누르면 시트 |
| `adSheets.ts` | 화면 내용 시트(`openAdCardSheet`, `openListAdSheet`, `openEmoticonThumbsSheet`)와 값 바꾸기(`toAdCardView`, `fromAdCardView`, `emoticonNames`, `fromEmoticonThumbsView`) |
| `content.ts` | 화면 내용의 기본값·키·다듬기 함수(2절), `isCroppedLogo` |
| `NewChatSheet.tsx` | 새로운 채팅 시트(`/chats/new`) + 팀채팅 안내. ← 는 공용 `useGoBack` |
| `metrics.ts` · `icons.tsx` | 치수(u)·아이콘 |

방 시트(`openRoomSheet`, `openNewRoomSheet`)는 채팅방(room)도 쓰므로 공용 자리 `components/edit/sheets/roomSheet.ts` 에 있다(docs/api/edit.md 12절).

## 2. 화면 내용 키 (content 표)

기본값은 `content.ts`, 바꾼 값만 저장소 content 표에 둔다(`useContent(키, 기본값)` — 바꾼 값이 없으면 기본값 그대로라 평소 화면이 기준과 같다).
저장소는 "배열인가·자료형이 같은가"까지만 보므로 화면은 `sanitize…` 로 칸마다 다듬는다(틀린 칸은 기본값). 편집 시트는 늘 모든 칸을 채워 저장한다.

| 키 | 값의 꼴 | 기본값 | 뜻 |
|---|---|---|---|
| `chats.adCard` | `AdCard` | `AD_CARDS[DEFAULT_AD_CARD]`(기준 화면의 광고 A) | 맨 위 광고 카드. 검사 플래그 `chatsAd`(a·c·d)가 있으면 그 카드를 대신 그린다 |
| `chats.listAd` | `ListAd` | `LIST_AD`(15번째 방 다음, 기준 영상의 광고) | 목록 사이 광고 줄 |
| `chats.emoticonThumbs` | `Record<string, string>` | `EMOTICON_THUMBS`(`sticker-1` 하나) | 미리보기 줄의 이모티콘 작은 그림(이모티콘 이름 → 그림). 표 전체를 바꾼다(기본값과 합치지 않음) |

```ts
type AdCard =
  | { kind: 'composed'; label: string; title: string; notes: string[]; tags: string[]; art: string }   // 글 + 그림(광고 A)
  | { kind: 'image'; label: string; src: string }                                                       // 카드 전체가 그림 한 장(광고 C·D)
type ListAd = { afterRooms: number; logo: string; title: string; advertiser: string; action: string }
```

- 그림 칸(`art`, `src`, `logo`, 작은 그림)은 자산 경로 또는 편집에서 고른 사진 `'img:<id>'`. 빈 글자면 그리지 않는다(광고 줄의 로고는 공용 Avatar 의 옅은 회색 면).
  바꾼 그림은 자리(카드 660×187, 오른쪽 그림 218×161, 작은 그림 40×40)를 꽉 채워 자른다(object-cover). 기본 그림은 자리와 크기가 같아 평소 모습 그대로다.
- `label`: 화면 읽기용 이름(보이지 않음). 시트는 글 + 그림이면 "광고: 제목", 그림 한 장이면 전의 이름을 그대로 저장한다.
- `notes`: 잰 자리가 두 줄뿐이라 두 줄까지만 그린다(셋째 줄은 칩 줄과 겹친다). `tags`: 그림 앞까지 들어가는 만큼만 보인다(넘친 칩은 가림, 전과 같음).
- `afterRooms`: 몇 번째 방 줄 다음에 끼우는지. 방이 그보다 적으면 보이지 않는다(기준에 그 경우가 없어 전과 같음). **0 이면 끼우지 않는다**(편집에서 광고 줄을 뺄 때 — 기준에 없는 값). 안읽음 보기에서는 빠진다.
- 이모티콘 이름: 메시지의 `emoticon` 값. 채팅방이 그리는 이름은 `screens/room/emoticons.ts` 의 `EMOTICONS`(room 몫) — 시트는 그 이름들과 표에 있는 이름을 보인다.

## 3. 편집 모드

편집 모드를 켜는 법·알약·편집 메뉴·시계는 `docs/api/edit.md`(EDITING 1절). 편집 모드를 끄면 점선·연필·"+"·알약이 하나도 남지 않는다(Editable 은 꺼져 있으면 자식을 그대로 돌려준다 — 평소 화면 겹침 값은 편집 전과 같다).

### 무엇을 어디서

| 누르는 곳(편집 모드) | 열리는 것 | 바꾸는 것 |
|---|---|---|
| 방 줄 | (평소처럼) 그 방으로 들어간다 | — |
| 방 줄 오른쪽 연필(`chats-row-edit-<방 id>`) | **방** 시트(`edit-sheet-room`) | 이름, 종류, 참여자, 사진, 인원, 알림 끔, 안 읽은 수, 자동 답장. "삭제"(확인), "들어가기"(`edit-sheet-room-action-0`) |
| 오른쪽 아래 "+"(`chats-edit-add`) | **새 채팅방** 시트(`edit-sheet-room-new`) | 종류, 참여자, 이름 → 저장하면 만들고 그 방으로 들어간다. 1:1 친구는 이미 있는 방으로 |
| 맨 위 광고 카드 | **채팅 광고 카드** 시트(`edit-sheet-chats-ad`) | 모양(글 + 그림 / 그림 한 장), 카드 그림, 제목, 작은 글 줄, 작은 칩, 오른쪽 그림. "기본값으로"(`…-action-0`), "목록 광고 줄 고치기"(`…-action-1`), "이모티콘 작은 그림 고치기"(`…-action-2`) |
| 목록 사이 광고 줄(어디를 눌러도) | **목록 광고 줄** 시트(`edit-sheet-chats-list-ad`) | 자리, 광고주 그림, 제목, 광고주 이름, 오른쪽 단추 글자. "기본값으로" |
| (광고 카드 시트에서) | **이모티콘 작은 그림** 시트(`edit-sheet-chats-emoticons`) | 이모티콘 이름마다 그림. "기본값으로" |

- **미리보기·시각·순서**는 그 방의 마지막 메시지에서 계산한다(방 시트에 없다). 바꾸려면 채팅방에서 메시지를 고친다.
- **시각 표기**("오후 2:03", "어제", "12월 7일")는 앱 시계의 지금으로 계산한다. 편집 메뉴의 시계를 하루 넘기면 다시 열지 않아도 바로 "오후 2:03" → "어제", "어제" → "12월 8일" 이 된다(그 밖에는 30초마다).
- **안 읽은 수**(줄의 빨간 숫자)는 방 시트에서 정한다. 300 이 넘으면 "300+"(공용 Badge). 메시지를 더해도 저절로 바뀌지 않고, 그 방에 들어가면 0 이 된다(데이터 약속).
  "안읽음" 칩과 하단 채팅 배지는 같은 숫자다(`useChatsBadgeCount` — 기본은 안 읽은 수 합계, 편집 메뉴 "탭 배지"에서 직접 정하면 그 숫자. 999 가 넘으면 "999+").
- **연필은 줄의 시각·숫자 자리를 덮는다**(줄 오른쪽 가운데 96×96, 공용 Editable badge). 편집 모드를 끄면 사라진다.
- **연필을 빠르게 두 번** 눌러도 방 시트는 한 장이다: 시트는 방을 저장소에서 읽은 뒤 뜨는데(수십 ms), 읽는 동안 들어온 여는 요청은 버린다(roomSheet.ts `openRoomSheet`, verify-chats 2026-12-10). 시트가 뜬 뒤의 누름은 시트와 그 어둠막이 받는다.
- **새 채팅방**: 메시지가 없는 방은 목록에 나오지 않는다 → 저장하면 시트가 닫힌 뒤 그 방으로 들어간다(`afterSave`). 첫 메시지를 쓰면 목록에 생긴다.
- **광고 줄·이모티콘 작은 그림을 광고 카드 시트에서 여는 까닭**: 광고 줄은 방이 15개 이상일 때만 보이고(빈 계정이면 안 보임), 작은 그림은 방 줄 안이라 누르면 방으로 들어간다. 광고 카드는 늘 보인다.
- **빈 계정**: 광고 카드만 보이고 목록 자리는 비어 있다(안내 그림·글 없음, EDITING 1절). "+" → 사람 고르기의 "새 사람 만들기"(친구가 없어도) → 저장 → 첫 방으로 들어간다.
- 잘라 온 로고(`/assets/chats/logo-*.png`)는 공용 Avatar 의 가장자리 선을 끄고 그린다(`isCroppedLogo` → `rim={false}`). 편집에서 고른 사진·기본 그림은 선을 그린다.

### 쓴 함수

| 함수 | 어디서 |
|---|---|
| `openRoomSheet` · `openNewRoomSheet` (`@/components/edit/sheets/roomSheet`) | 줄의 연필, "+" |
| `createRoom` · `updateRoom` · `deleteRoom` (`@/data/edit`) | 방 시트(roomSheet.ts 안) |
| `setContent` · `resetContent` (`@/data/edit`), `readContent` · `useContent` (`@/data/content`) | 광고·이모티콘 시트, 화면 |
| `useImageSrc` (`@/data/images`) | 광고 카드 그림·이모티콘 작은 그림(`'img:<id>'` → 주소). 광고 줄 로고는 Avatar 가 알아서 |
| `useNow` (`@/lib/clock`) | 줄 시각의 '지금'(ChatList 에서 한 번) |
| `useChatsBadgeCount` (`@/components/chrome/tabBadgeValues`) | "안읽음" 칩 숫자 |
| `useNavigateOnce` · `useGoBack` (`@/app/navigation`) | 검색·새 채팅·칩·줄 이동(빠른 두 번 누름에도 기록 한 칸), 새 채팅 시트 ← |
| `Editable` · `EditAddButton` (`@/components/edit/*`) | 줄 연필(badge)·광고 누름(tap)·"+" |

### 확인하는 법

```sh
# 편집 모드 모습(줄 연필·광고 점선·+·알약)
node tools/shot.mjs chats out.png --eval "window.__editMode.set(true)" --wait 400
# 방 시트 → 이름·사진·안 읽은 수 바꿔 저장(목록·"안읽음" 칩·하단 배지가 함께 바뀜)
node tools/shot.mjs chats out.png --eval "window.__editMode.set(true)" --wait 400 --click "[data-testid=chats-row-edit-direct-a]" --wait 900 \
  --type "[data-testid=edit-text-title]=>바뀐 이름" --click "[data-testid=edit-avatar-avatar-tone-purple]" --type "[data-testid=edit-number-unreadCount]=>500" \
  --click "[data-testid=edit-sheet-room-save]" --wait 900
# 방 지우기
node tools/shot.mjs chats out.png --eval "window.__editMode.set(true)" --wait 400 --click "[data-testid=chats-row-edit-direct-a]" --wait 900 \
  --click "[data-testid=edit-sheet-room-delete]" --wait 600 --click "[data-testid=edit-confirm-ok]" --wait 1200
# 광고 카드 제목 바꾸고 → "기본값으로"
node tools/shot.mjs chats out.png --eval "window.__editMode.set(true)" --wait 400 --click "[data-testid=chats-ad-card]" --wait 900 \
  --type "[data-testid=edit-text-title]=>새 광고 제목" --click "[data-testid=edit-sheet-chats-ad-save]" --wait 900 \
  --click "[data-testid=chats-ad-card]" --wait 900 --click "[data-testid=edit-sheet-chats-ad-action-0]" --wait 1000
# 빈 계정 → "+" → 새 사람 → 첫 방으로
node tools/shot.mjs chats out.png --empty --eval "window.__editMode.set(true)" --wait 400 --click "[data-testid=chats-edit-add]" --wait 900 \
  --click "[data-testid=edit-person-members-pick]" --wait 900 --click "[data-testid=edit-person-new]" --wait 400 \
  --type "[data-testid=edit-person-new-name]=>가나다" --click "[data-testid=edit-person-new-create]" --wait 400 \
  --click "[data-testid=edit-person-done]" --wait 900 --click "[data-testid=edit-sheet-room-new-save]" --wait 1500
```

- 시계를 하루 넘기는 단계는 docs/api/edit.md 11절의 "시계 하루 뒤로".
- 빈 계정 전체: `node tools/check.mjs chats --empty` — 10장 모두 페이지 오류 없이 찍힌다. 검사 명세(tools/specs/chats.json)에서 특정 줄을 찾는 단계 셋은 그 줄이 없으면 건너뛴다(예시 데이터에서는 늘 있어 평소 값은 같다).
- 시험: `screens/chats/chatsContent.test.ts`(다듬기·시트 값), `components/edit/sheets/roomSheet.test.ts`(방 ↔ 시트 값, 같은 친구의 1:1 방 찾기, 읽는 동안 두 번 열어도 시트 한 장).
