# 채팅방 화면 사용법 (`app/src/screens/room/`)

주소 `chat/:roomId` 의 화면. 명세는 `docs/spec/room.md`, 검사는 `tools/specs/room.json`.
모든 방을 일반 방(1:1·단체 공통) 모양으로 그린다. 오픈채팅방·알림톡 방·첨부 시트·이모티콘 패널은 만들지 않는다(사용자 결정).

## 1. 부품

| 파일 | 내보내는 것 | 하는 일 |
|---|---|---|
| `RoomPage.tsx` | `RoomPage()` | 주소의 방을 찾아 `GeneralRoom` 을 그린다. 처음부터 없는 방(또는 앞 칸이 없는 방)이면 `/chats` 로 바꿔 간다(replace). 보던 중 지워지면(편집 모드 방 시트의 "삭제") 시트·확인 창의 칸이 다 빠진 뒤 들어오기 전 칸으로 한 칸 뒤로 간다(기록에 /chats 가 두 칸 생기지 않게 — 요청 room 6, verify-room) |
| `GeneralRoom.tsx` | `GeneralRoom({ room })` | 화면 전체. 평소: 들어오면·메시지 수가 바뀌면 `markRoomRead(room.id)`(편집 모드에서는 하지 않음), 보내기는 `sendMessage(room.id, text)`. 뒤로는 공용 `useGoBack('/chats')`(`@/app/navigation`). 편집 모드 연결은 6절 |
| `RoomAppBar.tsx` | `RoomAppBar({ title, memberCount?, theme, onBack, onEditRoom })` | 상단바(뒤로 · 방 이름 · 인원 수 · 검색 · 통화 · 메뉴). 이름이 길면 "…", 인원 수는 자르지 않음. 방 이름 = 편집 모드 트리거(`EditTrigger`), 편집 모드에서 제목 줄 오른쪽 끝에 연필(`onEditRoom`) |
| `MessageList.tsx` | `MessageList({ rows, renderRow, top, bottomArea, theme })` | 메시지 목록(react-virtuoso). 맨 아래부터 보임(마지막 요소 아래 = 입력줄 위 − 24.5). 맨 아래에 있는 동안은 칸 높이가 늦게 바뀌어도(글꼴·접기) 맨 아래에 붙어 있음(사용자가 굴리거나 코드가 다른 곳으로 옮기면 떨어짐). 틀 높이·아래 시스템 여백이 바뀌면(키보드) 그만큼 스크롤 위치를 옮겨 내용이 입력줄과 함께 움직임(5절). 가로 넘침은 자름. 맨 아래로 버튼·스크롤 막대·날짜 칩. 하는 일은 아래 훅들로 나뉘어 있다(1.1절) |
| `rows.ts` | `buildRows(messages)`, `rowTime(row)`, `sideOf(message)`, 형 `Row`·`MessageRow`·`DateRow`·`SystemRow`·`Side` | 메시지 → 줄. 묶음(같은 사람·같은 분·같은 날)의 첫째(`first`: 프로필·이름·꼬리)·마지막(`last`: 시각), 날짜 구분 줄, 줄 위 간격(`gapTop`) |
| `MessageRowView.tsx` | `RowView({ row, theme, sender, onEdit })`, `MessageRowView`, `DateDividerRow`, `SystemRowView`, 형 `SenderFallback`·`OnEditMessage` | 줄 하나. `sender` 는 메시지에 보낸 사람 이름·그림이 없을 때 쓰는 값(1:1 상대). `onEdit(message)` 는 편집 모드에서 메시지·안내 줄을 누르면 불린다(`Editable`, 평소에는 그대로) |
| `MessageContent.tsx` | `MessageContent({ message, side, tail, theme })`, `EmoticonView({ name })`, `PhotoView({ image?, side, theme })` — `image.src`(`img:<id>`)가 있으면 그 사진을 `useImageSrc` 로 그림(틀에 꽉 차게 자름), 없거나 읽는 중이면 회색 자리 `` | 메시지 종류별 내용: 글 → 말풍선, 이모티콘 → 그림(모르는 이름 → 회색 자리), 사진 → 회색 자리(폭 360, 높이는 비율을 1:3~3:1 로 자른 값, 크기를 모르면 — `image` 없음·폭이나 높이 0 이하 — `PHOTO.defaultRatio` = 1600/720 → 360 x 800) + 공유 버튼, 글 아닌 답장 → 인용 말풍선 + 답장 표시 |
| `Bubble.tsx` | `TextBubble({ text, side, tail, theme, quote?, onMore? })`, `BubbleShell`, `QuoteBubble` | 말풍선. 폭 = 가장 긴 줄 + 여백(최대 494), 20줄 넘으면 "..." + "전체보기". 빈 글도 1줄 높이(64) |
| `ReactionRow.tsx` | `ReactionRow({ reactions, side, theme })` | 공감 줄(알약 + "+" + 공감한 사람, 높이 50). 상대 메시지 아래 진한 알약, 내 메시지 아래 옅은 알약. 한 줄(19.5..700.5)을 넘으면 다음 줄로 넘김. 모르는 종류는 이름 글자 |
| `InputBar.tsx` | `InputBar({ theme, onSend, onAttach?, onEmoji?, above? })` | 입력줄. Enter 로 보냄(한글 조합 중·빈 글 제외). + · 이모티콘 · # 은 누름 표시만. 편집 모드에서만 `onAttach`(+ → 사진)·`onEmoji`(이모티콘 고르기)·`above`(알약 위 줄)를 준다 |
| `ScrollOverlays.tsx` | `ScrollDownButton({ visible, onPress, bottomArea, theme })`, `ScrollIndicator({ thumbVisible, chipVisible, chipAppear?, progress, date, top, bottomArea })` | 맨 아래로 버튼(나타날 때 0.55 배에서 0.1초, 사라질 때 0.075초 옅어짐), 스크롤 막대 + 날짜 칩(막대와 칩이 보이는 때가 달라 따로 받는다. 막대는 바로 나타나고, 칩은 잰 진하기 표대로 — `chipAppear` 가 `'hand'`(기본) 면 0.19초, `'auto'`(맨 아래로 버튼) 면 0.27초. 둘 다 0.25초 동안 옅어짐) |
| `EmptyRoomCard.tsx` | `EmptyRoomCard({ theme, top, bottomArea })` | 메시지가 하나도 없는 방의 안내 카드(목록 영역 가운데) |
| `theme.ts` | 형 `RoomTheme`, `GENERAL_THEME` | 방 색(배경·말풍선·글자·알약·입력줄 판 등). 방마다 색을 바꾸려면 `RoomTheme` 값 하나를 더 만든다 |
| `metrics.ts` | `APPBAR_H`, `PILL`, `INPUT_AREA_H`, `GAP`, `BUBBLE`, `FOLD`, `REACTION`, `PHOTO`(`defaultRatio` 포함), `REPLY`(`lineH` 포함), `SCROLL_DOWN`, `SCROLL_DOWN_MOTION`, `INDICATOR`(나타나고 숨는 시간 포함), `EMPTY_CARD` … | 잰 치수(u)와 시간(초·ms). 근거는 각 상수의 주석 |
| `content.ts` | `ROOM_TEXT`, `ROOM_LABEL` | 화면의 고정 문구("메시지 입력", "전체보기", "[이름]에게 답장" …)와 버튼 이름(aria-label) |
| `emoticons.ts` | `EMOTICONS`, `REACTIONS`, `UNKNOWN_EMOTICON_BOX` | 메시지의 `emoticon` 이름 → 그림(`sticker-1` → `sticker-thanks.png`, `big-emoji-1` → `emoji-kiss.png`), 공감 `kind` → 그림(`laugh`, `heart`) |
| `icons.tsx` | `BackIcon` … `ShareIcon`, `DividerChevronIcon` | 화면 아이콘(SVG) |
| `useTightWidth.ts` | `useTightWidth(ref, text)` | 여러 줄 글의 가장 긴 줄 폭(u) |
| `useFontEpoch.ts` | `useFontEpoch()` | 글꼴 파일을 받을 때마다 느는 수. 글자 폭을 잰 값을 다시 재는 신호 |

`top` · `bottomArea` 는 CSS 길이다: `top` = 상태바 + 상단바(`calc(var(--inset-top) + 109u)`), `bottomArea` = 입력줄 영역(`calc(108u + var(--inset-bottom))`).

### 1.1 목록의 훅 (`MessageList` 안에서만 쓴다, 2026-12-10 room-fix 에서 나눔)

모두 같은 스크롤 요소(Virtuoso 의 바깥 div, `scrollerRef` 로 한 번만 받음)를 본다. 파일마다 맨 위 주석에 "왜"가 있다.

| 파일 | 내보내는 것 | 하는 일 |
|---|---|---|
| `useUserScrollInput.ts` | `useUserScrollInput(scroller)` → `{ byUser(), lastInputAt(), forget() }`, 형 `UserScrollInput` | 스크롤 요소 안의 손가락·휠·키 입력 시각. 입력 뒤 1초 안의 스크롤 = 사용자가 굴린 것 |
| `useScrollReadout.ts` | `useScrollReadout(scroller, rows)` → `{ readout: { distance, progress, date }, requestRead() }` | 맨 아래까지 남은 거리(u)·스크롤 비율·상단바 바로 아래 줄의 시각을 한 프레임에 한 번 읽음 |
| `useScrollIndicator.ts` | `useScrollIndicator(scroller, byUser, forced)` → `{ thumb, chip, chipCause, onScroll(), autoStart(), autoEnd() }`, 형 `IndicatorCause`(`'hand' \| 'auto'`) | 막대·칩이 보이는 때. 손 스크롤: 막대 바로·칩 0.2초 뒤, 마지막 스크롤 0.8초 뒤 숨김. 맨 아래로 버튼: 막대 바로·칩 0.08초 뒤, 닿은 뒤 막대 0.4초·칩 0.53초에 숨김. `forced`(플래그 `roomScrollIndicator`)면 늘 보임 |
| `usePinToBottom.ts` | `usePinToBottom(scroller, itemList, virtuosoRef, byUser)` → `{ onTotalHeightChanged }` | 맨 아래에 붙어 있기(2.5). `itemList` 는 줄 담는 요소(`components.List` 로 받음) |
| `useFollowInputArea.ts` | `useFollowInputArea(scroller, areaRef, onMoved)` | 키보드·아래 여백·편집 줄이 바뀌면 그만큼 `scrollTop` 을 옮김(5절). 맨 아래를 보고 있었으면 맨 아래에 둠 |
| `useScrollToBottom.ts` | `useScrollToBottom(scroller, input, { onStart, onArrive })` → `{ scrollToBottom(), moving }`, `scrollDownProgress(t)` | 맨 아래로 버튼의 이동: 잰 표(`SCROLL_DOWN_MOTION`)대로 0.284초 동안 프레임마다 `scrollTop` 을 옮김. 움직이는 동안(`moving`) 버튼을 그대로 둠. 도중에 사용자가 만지면 멈춤 |

## 2. 선택자 (`data-testid`)

| 이름 | 무엇 |
|---|---|
| `room` | 화면 전체 |
| `room-appbar` · `room-back` · `room-title` · `room-member-count` · `room-search` · `room-call` · `room-menu` | 상단바 |
| `room-list` | 목록(스크롤 요소, `data-scroll-root` 도 달림) |
| `room-bubble` · `room-more` · `room-reply-quote` · `room-emoticon` · `room-photo` · `room-share` | 메시지 내용 |
| `room-reaction-add` · `room-reaction-who` | 공감 줄의 원 버튼 |
| `room-scroll-down` · `room-scroll-thumb` · `room-date-chip` | 맨 아래로 버튼, 스크롤 막대, 날짜 칩 |
| `room-input-bar` · `room-input` · `room-attach` · `room-emoji` · `room-hash` | 입력줄 |
| `room-empty-card` | 빈 방 안내 카드 |
| `room-edit-row` · `room-edit-sender` · `room-edit-time` · `room-edit-system` · `room-edit-pencil` | 편집 모드에서만: 입력줄 위 줄과 그 칩, 상단바 연필(6절) |

줄에 붙는 속성: `data-row="message" | "date" | "system"`, 메시지 줄에는 `data-side="me" | "other"` 와 `data-message-id="<저장소 id>"`(안내 줄에도 `data-message-id`).
편집 모드에서 누를 수 있는 줄 안쪽에는 `data-editable="tap"`(점선), 상단바 제목 줄에는 `data-editable="badge"`.
말풍선 바탕에는 `data-bubble="me" | "other"`.
목록 안의 여백 요소: `data-room-top`(맨 위 = 상태바 + 상단바 높이, 날짜 칩이 "보고 있는 줄"을 고를 때 씀), `data-room-bottom`(맨 아래 = 아래 시스템 여백 `--inset-bottom` + 편집 줄 `--room-edit-row`, 평소 0).

## 3. 플래그

| 이름 | 기본 | 뜻 |
|---|---|---|
| `roomScrollIndicator` | false | true 면 스크롤 막대와 날짜 칩을 스크롤하지 않아도 보인다(검사용) |

## 4. 쓰는 데이터

`useRoomOrNull(roomId)`(읽는 중 `undefined` · 없는 방 `null` → 떠남, 위 `RoomPage.tsx` 줄), `useMessages(roomId)`, `useFriend(friendId)`, `markRoomRead(roomId)`, `sendMessage(roomId, text)`(`@/data`).
편집 모드에서는 더해서 `useMe`·`useFriends`(편집 줄만), 쓰기는 `@/data/edit` 의 `addMessage`·`updateMessage`·`deleteMessage`·`putImage`·`getImageSize` 만(6절).
메시지의 `senderName`·`senderAvatar` 가 있으면 그것을, 없으면 1:1 상대 친구(없으면 방 이름·그림)를 쓴다.

## 5. 키보드

실제 기기에서는 키보드가 올라오면 웹뷰가 줄어든다. 브라우저에서는 `--inset-keyboard` 만큼 화면 틀(`.app-frame`) 높이가 준다.
입력줄은 틀 아래에 붙어 있고(`var(--inset-bottom)` 만큼 띄움, 키보드가 있으면 0), `MessageList` 가 목록 높이와 입력줄 영역 높이의 변화를 재어(ResizeObserver)
그만큼 `scrollTop` 을 옮긴다(`useFollowInputArea`). 그래서 맨 아래에 있든 중간을 보고 있든 내용이 입력줄 윗변과 함께 올라가고 내려온다(명세 1.6: 모두 644 올라감).
목록 끝은 "끝 빈 줄(입력줄 영역 108 + 24.5, 높이 고정)" + 꼬리말 `data-room-bottom`(시스템 아래 여백)으로 나뉘어 있다. 끝 빈 줄의 높이를 바꾸면 Virtuoso 가 위로 움직이는 중에 그만큼 더 굴려 버리므로, 바뀌는 높이는 꼬리말에만 둔다.
검사·확인: `node tools/shot.mjs chat/general out.png --insets 48,0,672 --click "[data-testid=room-input]"`.

## 6. 편집 모드

편집 모드(방 이름을 빠르게 3번 누름, docs/EDITING.md 1절)에서 바뀌는 것. 끄면 아래 것이 모두 사라지고 평소 화면과 같다(검사 2026-12-10: 켰다 끈 화면 = 처음 화면, 커서 깜박임만 다름).
코드는 `app/src/screens/room/edit/` 에 모았다(파일마다 맨 위 주석에 "왜").

| 파일 | 내보내는 것 | 하는 일 |
|---|---|---|
| `edit/RoomEditRow.tsx` | `RoomEditRow({ room, messages, sender, onSender })` | 입력줄 위 줄: 보낼 사람 칩(누름 = 다음 사람, 0.5초 길게 = 사람 고르기), 시각 칩(→ 시계 시트), "+ 안내" |
| `edit/editRow.ts` | `EDIT_ROW`(높이 120 …), `EDIT_ROW_VAR`(`'--room-edit-row'`), `chipTimeText(at)` | 줄의 크기·CSS 변수 이름·시각 칩 글 |
| `edit/messageSheet.ts` | `openMessageSheet(messageId, fallback)`, `openNewSystemSheet(roomId, text)`, `openEmoticonSendSheet(roomId, who)`, `toMessageView`·`toMessagePatch`, `EMOTICON_OPTIONS`, 형 `MessageView` | 메시지·안내·이모티콘 시트(필드 목록과 값 바꾸기) |
| `edit/roomSend.ts` | `sendTextAs(roomId, who, text)`, `sendPhotoAs(roomId, who)` | 편집 모드의 보내기(칩의 사람, 시계의 지금, 자동 답장 없음). 실패하면 알림 |
| `edit/roomPeople.ts` | `roomPeopleOf(room, messages, friends)`, `nextPerson(cycle, current)`, `meRef(me)`, `senderFieldsOf(person)`, `personOfMessage(…)`, `SYSTEM_SENDER` | 이 방 사람의 차례(사람 고르기 시트와 같음: 1:1 상대 → 참여자 → 글쓴이)와 사람 ↔ 메시지 칸 바꾸기 |

| 바꾸는 것 | 어디서·어떻게 | 쓰는 함수 |
|---|---|---|
| 방(이름·종류·참여자·사진·인원·알림 끔·안 읽은 수·자동 답장·삭제) | 상단바 제목 줄 오른쪽 끝 연필(`room-edit-pencil`) → 방 시트 | chats 의 `openRoomSheet(roomId)`(`@/components/edit/sheets/roomSheet`, "들어가기" 없음) |
| 보낼 사람 | 입력줄 위 줄의 왼쪽 칩(`room-edit-sender`). 누를 때마다 나 → 이 방 사람1 → 사람2 …, 길게 누르면(0.5초) 사람 고르기(나·친구·새 사람). 길게 눌러 연 뒤 손을 떼고 0.3초 안에 오는 click 하나는 어디에 떨어지든 먹는다(터치에서 손 밑의 고르기 줄이 골라지지 않게 — verify-room) | `openPersonPicker({ includeMe, allowNew, roomId })` |
| 보낼 시각 | 시각 칩(`room-edit-time`, "12월 9일 오후 9:12", 멈춘 시계면 "· 멈춤") → 시계 시트(흐르기·멈춤·+1분·+10분·+1시간·+1일) | `openClockSheet()`. 보내는 메시지의 시각 = 시계의 지금(`now()`) |
| 글 보내기 | 입력칸 + Enter. 칩의 사람이 시계의 지금에 보낸다. 자동 답장은 부르지 않는다 | `addMessage({ roomId, senderId…, kind: 'text', text })` |
| 사진 보내기 | 입력줄 "+"(`room-attach`) → 앨범 → 사진 메시지(폭 360, 비율은 사진 크기, `PHOTO` 범위로 자름) | `pickImage` → `putImage` → `getImageSize` → `addMessage({ kind: 'image', image: { width, height, src: 'img:<id>' } })` |
| 이모티콘 보내기 | 입력줄 이모티콘 단추(`room-emoji`) → "이모티콘 보내기" 시트(`edit-sheet-emoticon`, 고르고 "저장" = 보내기) | `addMessage({ kind: 'emoticon', emoticon })`. 고를 수 있는 것 = `EMOTICONS` 의 이름(지금 `sticker-1`·`big-emoji-1`) |
| 안내 문구 더하기 | 입력줄 위 줄의 "+ 안내"(`room-edit-system`) → 문구 시트(`edit-sheet-system-new`, 처음 글 "<보낼 사람 또는 이 방 첫 사람>님이 들어왔습니다") | `addMessage({ senderId: 'system', kind: 'system', text })` |
| 메시지 하나 | 말풍선 줄(프로필·이름·내용·시각, 점선)을 누름 → 메시지 시트(`edit-sheet-message`): 종류(글·이모티콘·사진), 글, 보낸 사람, 시각, 이모티콘, 사진, 공감 목록(하트·웃는 얼굴, 수 1~999), 답장(원래 글쓴이·원래 글 — 원래 글만 적고 글쓴이를 비우면 "답장의 원래 글쓴이를 적으세요"로 저장하지 않음), 읽음 숫자 자동/직접(0~999), 삭제 | `updateMessage(id, patch)`·`deleteMessage(id)`. 값 바꾸기는 `toMessageView`·`toMessagePatch`(`edit/messageSheet.ts`) |
| 안내 문구 하나 | 안내 줄(가운데 작은 글)을 누름 → 안내 시트(`edit-sheet-system`): 문구, 시각, 삭제 | `updateMessage`·`deleteMessage` |

- 저절로 되는 것(편집하지 않음): 날짜 구분 줄(날이 바뀌는 곳), 시각 묶음(같은 사람·같은 분·같은 날), 채팅 목록의 미리보기·시각·순서(마지막 메시지에서 계산 — `addMessage` 등이 함께 고침).
- 읽음 숫자("1")는 그리지 않는다(docs/research/edit-research.md). 메시지 시트의 읽음 숫자는 데이터(`unreadOverride`)에만 남는다.
- 사람 → 메시지 칸(`senderFieldsOf`): 나 = `senderId: 'me'`, 이름·그림 지움 / 그 밖 = `senderId`·`senderName`·`senderAvatar`. 메시지 시트는 보낸 사람을 바꿨을 때만 이 칸을 쓴다(그대로면 이름이 비어 있는 예시 데이터 메시지가 계속 친구 이름을 따라간다).
- 종류를 바꿔 저장하면 그 종류에 맞지 않는 칸(글 메시지의 이모티콘·사진 등)은 지운다.
- 편집 모드에서는 `markRoomRead` 를 부르지 않는다(방 시트에서 정한 안 읽은 수가 상대 글을 쓸 때마다 0 이 되지 않게). 켜고 끄는 것만으로는 부르지 않는다.
- 배치: 입력줄 위 줄(높이 120 = 칩 96 + 위아래 12, `EDIT_ROW` — `edit/editRow.ts`)은 `InputBar` 의 뿌리 안, 알약 위에 놓여 입력줄 판이 함께 덮는다.
  늘어난 높이는 뿌리의 CSS 변수 `--room-edit-row` 로 목록 꼬리말·`BOTTOM_AREA` 에 더해진다(평소에는 변수가 없어 0). 떠 있는 "편집 중" 알약은 `useEditFloatLift(120)` 로 그만큼 올린다.
- content 키는 쓰지 않는다(채팅방의 고칠 내용은 모두 저장소의 방·메시지).
- 정한 값(기준 없음): 줄 높이 120·칩 사이 12·칩 그림 52·이름 최대 폭 200·길게 누름 0.5초, 공감·읽음 숫자 위 끝 999, 이모티콘 이름표 "스티커 1"·"큰 이모지 1"(그림 내용을 글로 짐작하지 않음).

버튼은 공용 `Pressable` 을 쓴다. `onClick` 이 없어도 누름 표시는 나온다(지금 결과가 없는 버튼들이 그렇다).
