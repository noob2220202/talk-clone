# 채팅방 부가 화면 사용법 (`app/src/screens/room-extras/`)

첨부 시트(+) · 사진 고르기 · 이모티콘 패널. 명세는 `docs/spec/room-extras.md`, 검사는 `tools/specs/room-extras.json`.
방(room 담당)이 + / 이모티콘 단추를 이 부품에 잇는다(`GeneralRoom.tsx`, 연결 끝남). 이 영역은 부품 안의 모양·동작·편집만 맡는다.

## 1. 부품

| 파일 | 내보내는 것 | 하는 일 |
|---|---|---|
| `AttachSheet.tsx` | `AttachSheet({ open, onClose, roomId })` | 첨부 시트. 어둠막 + 흰 시트(반 높이 윗변 807 / 전체 = 상태바 아래 4 → 52), 손잡이 끌기, 내용 스크롤과 이어지는 끌기, 뒤로 가기 = 닫기(공용 `BackDismiss`). "사진"을 누르면 시트를 닫고(onClose 를 부름) 닫힘이 끝난 뒤 **이 부품 안에서** 사진 고르기를 연다 |
| `PhotoPicker.tsx` | `PhotoPicker({ open, onClose, roomId })` | 사진 고르기(P1). 따로 쓸 수도 있다. × · 뒤로 가기 = 닫기(움직임 없이) |
| `EmojiPanel.tsx` | `EmojiPanel({ open, onClose, roomId })`, 형 `EmojiTab` | 이모티콘 패널(탭 4개: 검색·이모티콘·미니·발견, 처음은 이모티콘). `open` 이 false 면 아무것도 그리지 않는다. 네 탭 내용은 늘 함께 그려 둔 가로 띠(쪽마다 720)이고, 탭을 누르면 흰 알약(0.2초)과 띠(`pagerMotion`)가 움직인다. 보이지 않는 쪽은 `inert`·`aria-hidden`. 뒤로 가기·여닫는 움직임은 방이 맡는다(onClose 는 지금 쓰지 않음 — 안에 닫는 단추가 없다) |
| `pagerMotion.ts` | `pagerMotion(from, to)` → `{ keyframes, times, ease, duration }`, `PAGE_U`·`SCROLL_SPEED`·`DECEL_RATIO`·`NEAR_U`·`FRAME_S`·`DECEL_EASE` | 탭 내용 띠의 움직임(명세 3.2절 모형, 테스트 `pagerMotion.test.ts`). motion 의 `animate(값, keyframes, { duration, times, ease })` 에 그대로 넘긴다 |
| `AttachMenu.tsx` | `AttachMenu({ onPhoto })` | 첨부 시트 안 내용(최근 사진 줄·메뉴 14줄·툴바 카드) |
| `emojiTabs.tsx` | `EmoticonTab`, `SearchTab`, `MiniTab`, `DiscoverTab` | 탭 내용 |
| `attachIcons.tsx` · `attachPaths.ts` · `emojiIcons.tsx` | 아이콘 SVG | 메뉴 아이콘 14개·툴바 그림은 #11·#13·#14 에서 딴 윤곽선, 나머지는 잰 값으로 그린 SVG(래스터 없음) |
| `sheetMath.ts` | `sheetStops`, `settleStop`, `dimRatio`, `clampOffset`, `sheetHeightOf`, `HALF_VISIBLE_U`, `FULL_GAP_U`, `FLING_U_PER_MS` | 시트 단계 계산(테스트 `sheetMath.test.ts`) |
| `useSheetDrag.ts` | `useSheetDrag({ y, sheetRef, scrollRef, onClose })`, `attachSheetStops(sheet)` | 손잡이(포인터)·내용(터치) 끌기, 지금 화면 크기의 멈춤 자리(px) |
| `content.ts` | 키 `ATTACH_CONTENT_KEY`·`PICKER_CONTENT_KEY`·`EMOJI_CONTENT_KEY`, 기본값, `sanitize…`, 형 `PhotoSlot` | 화면 내용 기본값(편집 모드로 바꿈) |
| `editSheets.ts` | `editAttachContent`, `editPickerContent`, `editEmojiContent(value, tab)` | 편집 시트 |

## 2. 방에서 쓰는 법

```tsx
const [attachOpen, setAttachOpen] = useState(false)
const [emojiOpen, setEmojiOpen] = useState(false)
// 첨부 시트: 늘 그려 두고 open 만 바꾼다(닫힌 뒤 사진 고르기가 이 부품 안에서 열리므로 {open && …} 로 빼지 않는다)
<AttachSheet open={attachOpen} onClose={() => setAttachOpen(false)} roomId={room.id} />
// 이모티콘 패널: 방이 화면 아래 672.5 높이 자리를 만들고(입력줄을 그 위로) 그 안에 넣는다. 패널은 자리를 꽉 채운다
<div className="absolute inset-x-0 bottom-0 h-672.5">
  <EmojiPanel open={emojiOpen} onClose={() => setEmojiOpen(false)} roomId={room.id} />
</div>
```

- 시트는 `#overlay-root` 로 그려진다(공용 `OverlayPortal`). 방의 z 순서와 상관없다.
- 검사 id: `room-extras-attach`(전체) · `-attach-sheet` · `-attach-handle` · `-attach-scroll` · `-attach-dim` · `-attach-photo`(메뉴 "사진") ·
  `-attach-transfer` … `-attach-calendar`(메뉴 줄) · `-attach-photos`(최근 사진 줄) · `-attach-send` · `-attach-toolbar` ·
  `room-extras-picker` · `-picker-close` · `-picker-scroll` · `-picker-bar` · `room-extras-emoji-panel` · `-emoji-tab-{search,emoticon,mini,discover}` ·
  `-emoji-{emoticon,search,mini,discover}`(탭 내용) · `-emoji-page-{search,emoticon,mini,discover}`(띠의 쪽 칸 — 왼쪽 끝으로 띠 자리를 잴 수 있다).

## 3. 편집 모드

편집 모드에서 방 입력줄 위 편집 줄의 칩(room 담당)으로 부품을 연다: `room-edit-attach` → 첨부 시트, `room-edit-emoji` → 이모티콘 패널.
부품 안에서 아래 자리를 누르면(누름 편집, 점선 테두리) 편집 시트가 열린다.

| 누르는 곳 | 시트(검사 id) | 고치는 것(content 키) |
|---|---|---|
| 첨부 시트의 최근 사진 줄 · 툴바 카드 | `room-extras-edit-attach` | `room-extras.attach`: 최근 사진 목록(사진 넣기·지우기·순서), 툴바 카드 두 줄 |
| 사진 고르기의 격자 · 제목 | `room-extras-edit-picker` | `room-extras.picker`: 앨범 이름, 사진 수 글자, 격자 사진 목록 |
| 이모티콘 패널의 탭 내용 | `room-extras-edit-emoji` | `room-extras.emoji`: 탭마다 그 탭의 칸(묶음 그림·고른 묶음·이름·이모티콘 그림 / 띠 글·키워드·미리보기 그림 / 조합 그림(기본 6칸 — 예전에 저장한 5칸 목록은 그대로 5칸) / 칩·광고 그림·글·단추 글) + 발견 빨간 점. 편집 모드에서도 탭은 바꿀 수 있다 |

- 모두 "기본값으로" 동작이 있다(`resetContentAction`). 평소 화면은 바꾼 값이 없으면 기준과 같다.
- 기본값의 "자주 사용하는 키워드"(점심·ㅋㅋ·안녕하세요·응·ㄱㄱ)는 기준의 개인 낱말 대신 넣은 같은 글자 수 더미다.
- 사진은 편집 시트의 "사진 고르기"로 넣는다(`putImage` → `img:<id>`, 화면은 `useImageSrc`). 편집 모드를 꺼도 남는다.
- 사진·이모티콘을 방에 **보내는** 편집(사진 메시지·이모티콘 메시지 만들기)은 room 담당(docs/EDITING.md 4절)이다. 여기서는 화면에 보이는 것만 고친다.
- 송금은 모양만이다: 첨부 시트의 "송금" 줄은 눌러도 아무 일 없고 편집할 것도 없다.

## 4. 확인하는 법

```sh
# 첨부 시트(반 높이) — 방 입력줄 + 를 누른다
node tools/shot.mjs chat/general out.png --wait 800 --click "[data-testid=room-attach]" --wait 900
# 끝까지 스크롤 / 전체 높이 / 사진 고르기
… --scrollY "99999@[data-testid=room-extras-attach-scroll]"   … --drag "360,822,360,40" --wait 900
… --click "[data-testid=room-extras-attach-photo]" --wait 1400
# 이모티콘 패널과 탭
node tools/shot.mjs chat/general out.png --wait 800 --click "[data-testid=room-emoji]" --wait 900 --click "[data-testid=room-extras-emoji-tab-mini]" --wait 600
# 편집: 칩으로 첨부 시트 → 최근 사진 줄 → 시트, 툴바 첫 줄 바꾸기
node tools/shot.mjs chat/general out.png --wait 800 --eval "window.__editMode.set(true)" --wait 400 \
  --click "[data-testid=room-edit-attach]" --wait 900 --click "[data-testid=room-extras-attach-photos]" --wait 900 \
  --type "[data-testid=edit-text-toolbarTitle]=>새 글" --click "[data-testid=room-extras-edit-attach-save]" --wait 900
node tools/check.mjs room-extras
```
