# friend-add 쓰는 법

친구 추가 묶음 — 친구 추가 시트(`/friends/add`), QR 스캔(`/add-friend/qr`), 연락처로 추가(`/add-friend/contact`), 카카오톡 ID로 추가(`/add-friend/id`, `AddByIdPage` — 시트의 "카카오톡 ID" 가 시트 자리를 바꿔 연다).
화면의 잰 값·동작은 `docs/spec/friend-add.md`. 화면 파일은 `app/src/screens/friend-add/`.

## 1. 다른 묶음이 쓰는 것

없다. 네 화면은 주소로만 연다(`app/src/app/router.tsx`. `AddByIdPage` 는 router 가 쓰는 내보내기 이름). 이 폴더의 부품·함수는 이 묶음 안에서만 쓴다.
←·이동은 공용 `useGoBack('/friends')`·`useNavigateOnce()`(`@/app/navigation`, docs/api/app.md), 나갈 때의 "아래로 밀기"는 앱 틀(RouteStage)이 그린다.

## 2. 편집 모드

평소 모드의 모습·동작은 그대로다(`Editable` 은 감싸는 요소를 만들지 않는다). 편집 모드에서만 누르는 자리(점선)와 "+" 가 생긴다.
시트 모양·필드는 모두 공용 편집 부품(`openEditSheet`, docs/api/edit.md). 시트를 여는 함수는 `screens/friend-add/friendAddSheets.ts`.

| 화면 | 누르는 곳 | 열리는 것(검수용 testId) | 바꾸는 것 |
|---|---|---|---|
| 친구 추가 시트 아래 QR 카드 | 이름·아이디 | 내 프로필 시트 — 편집 메뉴의 "내 프로필 편집"과 같은 `openMyProfileSheet`(`edit-sheet-me`) | `updateMe`(QR 무늬도 새 아이디로 다시 그려진다) |
| 같은 카드 | 오른쪽 위 캐릭터 그림, QR 흰 판 | QR 카드 시트(`edit-sheet-qr-card`): 그림(image — "지우기"면 그림 없음), QR 에 담는 주소의 앞부분(text), "기본값으로" | 화면 내용 `friend-add.qrCard` |
| 연락처로 추가 | 국가 줄 "대한민국 +82"(결과 카드가 떠서 줄이 막힌 뒤에도 편집 모드에서는 눌린다 — verify-friend-add) | 국가 시트(`edit-sheet-country`): 나라 이름(빈 값 거절), 국가 번호, "기본값으로" | 화면 내용 `friend-add.country` |
| 연락처로 추가 | "+"(오른쪽 아래 떠 있는 단추, 공용 `EditAddButton`) | 번호로 찾을 친구 추가(`edit-sheet-phone-friend-new`): 이름·프로필 사진·전화번호. 처음 값은 입력칸에 친 번호(숫자만)와 이름 | `addFriend({ name, avatar, phone })` |
| 연락처로 추가의 결과 카드 | 친구 이름 | 번호로 찾는 친구(`edit-sheet-phone-friend`): 이름·프로필 사진·전화번호, 삭제 | `updateFriend` · `deleteFriend`(지우면 결과 카드를 걷는다) |
| 카카오톡 ID로 추가 | "내 아이디" 칸(`friend-add-id-mine`) | 내 프로필 시트(`openMyProfileSheet`, `edit-sheet-me`) | `updateMe` 의 카카오톡 아이디(`Me.talkId`) — 칸 오른쪽 값(`friend-add-id-mine-value`) |
| 친구 추가 시트 · QR 스캔 | — | 앱 글자·아이콘뿐이라 바꿀 것이 없다 | — |

- 결과 카드의 사진은 누르는 자리가 아니다: 공용 `Avatar` 가 누름 속성을 DOM 까지 넘기지 않는다(docs/api/edit.md 3절). 친구 시트에 사진 칸이 있다.
- "공유"·"추천친구"·ID 화면의 "확인"(늘 꺼짐 — 찾기 결과 화면이 기준에 없음) 등 평소에 눌러도 아무 일 없는 단추는 편집 모드에서도 그대로다.
- ID 화면의 입력칸(`friend-add-id-input`)은 화면 안 상태(저장하지 않음)다. 20자까지, 글자 수 표시 `friend-add-id-count`.

### 2.1 화면 내용(content 표)

| 키 | 꼴 | 기본값(`screens/friend-add/content.ts`) | 읽는 곳 |
|---|---|---|---|
| `friend-add.qrCard` | `{ character: string \| null; linkBase: string }` — character = 자산 경로 또는 `'img:<id>'`, `null` 이면 그리지 않음. QR 내용 = `linkBase` + 내 아이디(`encodeURIComponent`) | `{ character: '/assets/friend-add/qr-card-character.png', linkBase: 'https://example.com/' }` | `MyQrCard` |
| `friend-add.country` | `{ name: string; dialCode: string }` | `{ name: '대한민국', dialCode: '+82' }` | `AddByContactPage` 의 국가 줄 |

- 저장소는 맨 위 꼴만 보므로 화면이 `qrCardOf`·`countryOf`(content.ts)로 칸마다 확인한다. 꼴이 틀린 칸은 기본값.
  값 전체가 `null` 이어도 기본값이다(저장소는 어느 키든 `null` 을 그대로 준다 — data.md E3. 이 두 키에는 숨김이 없다. 전에는 화면 전체가 오류 화면이 됐다 — verify-friend-add).
- 그림은 `useImageSrc` 로 읽고, 112 × 103 자리에 비율대로(`object-contain`) 넣는다. 기본 그림은 자리와 크기가 같아 평소 모습 그대로다.
- "기본값으로" = `resetContent(키)`(시트가 닫힌 뒤 부르고, 실패하면 알림).

### 2.2 번호로 찾을 수 있는 사람

- = 전화번호(`Friend.phone`, 숫자만)가 있는 친구. "확인"의 결과 판정(`findFriendByPhone`, docs/api/data.md 3절)이 친구 표의 `phone` 색인에서 찾는다.
  새 표나 내용 키를 만들지 않았다 — 기준 화면의 결과도 "이미 등록된 친구입니다."뿐이다(video1 t046·t066).
- 시트의 저장 규칙: 이름은 앞뒤 공백을 자르고 비면 거절, 전화번호는 숫자만 남기고 비면 거절, 같은 번호의 다른 친구가 있으면 거절
  (찾기는 그 번호의 첫 친구만 돌려주므로 둘이면 하나는 찾을 수 없다). 새 친구의 처음 그림은 파란 기본 그림(시트에서 바꾼다).
- 이렇게 더한 사람은 친구 목록에도 보이는 보통 친구다. 상태 메시지·생일 같은 다른 칸은 친구 탭의 친구 시트에서 고친다(docs/api/friends.md).
- 예시 데이터의 두 사람(`seed/friend-add.ts`: 01000000001 보라, 01000000002 파랑 = 빈 방 `empty` 의 상대)은 그대로다.

### 2.3 빈 계정에서 연락처 흐름

1. `/add-friend/contact` → 편집 모드 → 번호·이름을 치고 "확인" → "입력하신 번호를 친구로 추가할 수 없습니다."
2. "+" → (친 번호·이름이 들어 있다) "저장" → 다시 "확인" → 결과 카드
3. "1:1채팅" → `openDirectRoom`(방이 없으면 빈 방 `direct-<친구 id>`) → `/chats` 로 바꾸기 → `/chat/<방 id>` 를 쌓음. 방에서 뒤로 → 채팅 탭.
   빠르게 두 번 눌러도 방 열기·이동은 한 번이다.

### 2.4 확인한 것(2026-12-10)

- playwright 임시 스크립트로 2.3 흐름(빈 계정), QR 카드 시트(주소 바꿈·그림 지움·"기본값으로", 흰 판으로 열기), 내 프로필 시트, 국가 시트(바꿈·빈 이름 거절·"기본값으로"),
  친구 시트(이름 바꿈·같은 번호 거절·삭제 뒤 카드 걷힘)를 돌렸다. 페이지 오류 없음. 평소 모드 겹침 값은 편집 전과 같다.
- 검사 도구 주의: `page.clock.setFixedTime` 을 건 브라우저 context 에서 `page.goto` 로 두 번째 문서를 열면, 편집 시트가 저장·"기본값으로" 뒤에 닫히지 않고
  그 뒤 동작("기본값으로"·삭제)이 돌지 않았다. 고정 시각 없이, 또는 문서마다 새 context 로 열면 같은 순서가 그대로 된다. 여러 화면을 이어 볼 때는 문서마다 새 context 를 쓴다.
