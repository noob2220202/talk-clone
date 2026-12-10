# chats 의 요청

채팅 탭(목록·안읽음·새로운 채팅 시트·설정 팝오버)을 만들다가 다른 구역에 필요해 보인 것. 직접 고치지 않았다.
근거 수치는 `docs/spec/chats.md`, 겹침 결과는 `node tools/check.mjs chats`.

## 1. data: 채널 방의 아바타를 로고 그림으로 — 처리됨

- 처리됨(2026-12-09 확인): data 가 `seed/chats.ts` 의 `logo()` 로 14개 방에 로고를 넣었다. 아래는 요청했던 내용의 기록.

- 무엇을: `seed/rooms.ts` 의 채널 방 `avatar` 를 `photo(n)` 자리표시에서 `{ kind: 'image', src: '/assets/chats/logo-<이름>.png' }` 로.

  | 방 id | 자산 |
  |---|---|
  | `gift` | `logo-gift.png` |
  | `kfc` | `logo-kfc.png` |
  | `wallet` | `logo-wallet.png` |
  | `burgerking` | `logo-burgerking.png` |
  | `baemin-gift` | `logo-baemin-gift.png` |
  | `kakaopay` | `logo-kakaopay.png` |
  | `orzo` | `logo-orzo.png` |
  | `kakaobank` | `logo-kakaobank.png` |
  | `moneytree` | `logo-moneytree.png` |
  | `hanamoney` | `logo-hanamoney.png` |
  | `unipass` | `logo-unipass.png` |
  | `meritz` | `logo-meritz.png` |
  | `smokylab` | `logo-smokylab.png` |
  | `iwinv` | `logo-iwinv.png` |

  2026-12-11 영상에서 자른 로고는 지움 — 자리 표시: 위 표의 `burgerking` ~ `iwinv` 열한 파일은 영상(video1 t076·t078)에서 자른 흐린 그림이라 지웠고,
  그 방들은 다시 자리 표시 `photo(hue)` 다(예시 데이터 판 9, docs/requests/video3-chrome.md 1·4). 남은 로고는 `logo-gift` · `logo-kfc` · `logo-wallet`.

- 왜: 기업 로고는 잘라 써도 되는 자산이다(COMMON 1.3). 자산은 이미 `app/public/assets/chats/` 에 있다(명세 5.1, 90 x 90, 모서리는 Avatar 가 둥글린다).
  `seed/rooms.ts` 머리 주석에도 "채팅 화면 담당이 로고를 잘라 avatar 를 image 로 바꾼다" 고 되어 있지만, 이번 작업 지시는 data 파일을 고치지 말라고 해서 요청으로 남긴다.
- 확인한 것: 위 표대로 저장소를 바꿔(캡처 도구의 `--eval`) 찍으면 로고 자리가 chats.jpg 의 3·4·6번 줄 로고와 1 안으로 겹친다.
- 그 사이에는: 겹침 검사에서 로고 자리가 색 면으로 나온다(가리지 않았다 — 데이터가 바뀌면 맞는 자리라서).

## 2. data: 미리보기 줄 수가 기준과 다른 방 두 개 — 처리됨

- 처리됨(2026-12-09 확인): 두 방이 기준 문구가 되어 1줄. 1~27번 줄의 아바타 위 끝(줄 위 끝 + 16)이 명세 2.4절 표의 A 값과 모두 같다(479 … 3975, 차이 0).
  바뀐 데이터로 잰 겹침: `chats-top` 3.42%, `chats-unread` 6.60%, `chats-settings` 5.05%, `chats-loading-ad` 4.04%(그 전 측정 8.61·12.50·10.08·9.08% 에는 이 묶음의 코드 수정도 섞여 있어 데이터만의 효과는 아니다). 아래는 요청했던 내용의 기록.

- 무엇이: 아래 두 방의 미리보기는 기준에서 1줄인데, 더미 문장이 글자 칸(x 143..570, 폭 427)보다 길어 2줄로 넘어간다 → 줄 높이가 124 가 아니라 144.5 가 되고 그 아래 줄이 모두 20.5 씩 내려간다.

  | 방 id | 지금 더미 | 우리 글꼴로 줄 수 | 기준 |
  |---|---|---|---|
  | `gift` | `(광고)포근한 극세사 담요 2장 세트 1+1 특가` | 2 | 1줄(chats.jpg 3번 줄, 잉크 145..565) |
  | `burgerking` | `(광고)연말 모임엔 넉넉한 세트 메뉴로 준비하세요!` | 2 | 1줄(video1 t076, 명세 2.4 의 12번) |

- 제안: 기업·채널의 광고 문구는 개인정보가 아니므로 기준 문구를 그대로 써도 된다(COMMON 1.2 마지막 항목). 명세 `docs/spec/chats.md` 2.4절 표에 기준 문구가 있다
  (선물하기 `(광고)멜리멜로 세정티슈 180매 2+1개입`, 버거킹 `(광고)연말 모임 다음날엔 해장와퍼!`). 다른 채널 줄도 기준 문구를 쓰면 겹침 검사에서 그 줄의 글자가 그대로 맞는다.
- 확인한 것: 두 문장을 위 기준 문구로 바꿔 찍으면 1~27번 줄의 아바타 위 끝이 명세 2.4절 표의 A 값과 모두 0.5 안으로 같다(479, 623.5, 747.5, 871.5, 1016, 1140, 1264, 1414, 1538, … 2178.5, 2323, 광고 줄 2467.5, 2591.5 …).
- 그 사이에는: 겹침 검사 `chats-top`·`chats-unread`·`chats-settings`·`chats-loading-ad` 의 3번 줄 아래가 20.5 어긋나 불일치가 크게 나온다(남은 차이로 보고).

## 3. data: 맨 위 방(알림톡 → 일반 더미 방) — 처리됨

- 처리됨(2026-12-09 확인): 맨 위 방이 일반 더미 방(id `library`)이 되었다. 아래는 요청했던 내용의 기록.

- 무엇을: ARCHITECTURE 9절대로 맨 위 "하나카드" 알림톡 방을 같은 꼴의 일반 더미 방으로(미리보기 1줄 + 빈 둘째 줄 + 뒤에 글, 오늘 오후 2:03, 안 읽은 수 0 / `seedState=video` 에서 4).
- 화면 쪽: 방 종류로 따로 그리는 것이 없어 무엇으로 바뀌어도 된다. 검사 명세는 1번 줄의 아바타·제목·미리보기 1줄째를 이미 가려 두었다(`tools/specs/chats.json`).

## 4. chrome: 스크롤 막대 — 처리됨

- 처리됨(2026-12-10 verify-chats 확인): `TabScreen` 이 오른쪽 스크롤 막대를 저절로 그린다(docs/requests/chrome.md 5, docs/api/chrome.md "스크롤 막대"). 채팅 탭은 할 일이 없다. 아래는 요청했던 내용의 기록.


- 무엇을: 탭 본문을 스크롤하는 동안 오른쪽 끝에 보이는 스크롤 막대.
- 근거(영상, ±2): video1 t075~t078 채팅 목록. x 712..720(폭 약 8), 색 #b2b2b2 근처, 길이는 전체 목록에서 약 123~131, 안읽음 필터(목록이 짧음)에서 약 316(t082·t083). 위치는 내용의 스크롤 비율에 비례. 멈춘 뒤 사라지는 시간은 못 쟀다.
- 왜 chrome 인가: 스크롤 요소가 `TabScreen` 안에 있다. 친구 탭 등 다른 탭 화면에도 같은 막대가 있는지는 각 명세에서 확인할 일.
- 그 사이에는: 채팅 탭은 막대 없이 그린다. 겹침 검사 `chats-scrolled` 에서 막대 자리(712..720)가 차이로 남는다(가리지 않음).

## 5. data: 20번 줄(선생님 1:1, `teacher-a`)의 안 읽은 수 1 → 0 — 처리됨(총괄 결정: 0, `extra-10` +1, SEED_VERSION 3)

- 무엇이: `seed/chats.ts` 의 `teacher-a` 가 `unread: 1` 이라 빨간 배지 "1" 이 그려진다. 기준에는 배지가 없다.
- 근거: video1 t077 에서 이 줄(아바타 위 끝 967.5)의 배지 자리 650..695 x 1010..1044 가 전부 흰색(#ffffff 100%), t078(아바타 위 끝 411)의 같은 자리 455..489 도 전부 흰색. 같은 장면의 이웃 줄(하나머니 3, 관세청유니패스 1, 메리츠 1)은 배지가 보인다. 명세 2.4절 표도 20번 배지 0.
- 함께: 0 으로 바꾸면 보이는 줄의 합이 52 가 되므로, 하단 탭 배지 124 를 지키려면 `extra-*` 방의 합을 71 → 72 로(명세 2.4절 "합계").
- 그 사이에는: 겹침 검사 `chats-scrolled` 에서 그 배지 자리(약 35 x 35)가 차이로 남는다. 화면 쪽은 고칠 것이 없다(안 읽은 수를 그대로 그린다).


## 6. ui: 주소로 연 위 시트를 화면 안 ← 로 닫으면 다시 열 때 시트가 안 나온다(OverlayOutlet) — 처리됨

- 처리됨(2026-12-10 verify-chats 확인): 고쳐진 `OverlayOutlet` 에서 권장 방식(← → `open=false` → `onExited` 에서 `navigate(-1)`)으로 닫은 뒤 다시 열면 시트가 나온다.
  캡처 도구의 브라우저에서 ← 와 시스템 뒤로 가기를 번갈아 6번씩, 새 문맥 3개에서 모두 18번 열고 닫음 → 매번 `/chats/new` 에 시트 1개, 닫으면 `/chats`·history idx 0·시트 0. 닫히는 동안 ← 를 두 번 눌러도 한 칸만 돌아감.
  그래서 `NewChatSheet.tsx` 를 권장 방식으로 바꿨다(아래 "그 사이에는" 의 임시 방식은 없앰). 아래는 요청했던 내용의 기록.

- 무엇이: docs/api/ui.md 가 권하는 방식(← → `open=false` → 닫힘 움직임 → `onExited` 에서 `navigate(-1)`)으로 닫은 뒤, 같은 주소를 다시 열면 주소는 바뀌는데 시트가 그려지지 않는다. 새로 고칠 때까지 계속.
- 다시 해 보는 법(캡처 도구의 브라우저, 2026-12-09):
  - friends: `/friends` 에서 `[data-testid=friends-add]` 누름 → 0.7초 → `[data-testid=friend-add-back]` 누름 → 1초 → 다시 `friends-add` 누름 → 0.7초 뒤 주소 `/friends/add`, `[data-testid=friend-add-sheet]` 없음.
  - chats(고치기 전 같은 방식이었을 때): `chats-new` → `chats-newchat-back` → 다시 `chats-new` → 주소 `/chats/new`, `chats-newchat` 없음.
  - 시스템 뒤로 가기(`history.back()`)로 닫은 뒤 다시 열면 잘 나온다.
- 까닭(코드를 읽고 짐작, 확인은 위 재현까지): 시트가 먼저 스스로 닫혀(안쪽 `AnimatePresence propagate` 에 자식이 없음) 주소가 바뀌면,
  `OverlayOutlet` 의 바깥 `AnimatePresence` 가 빠지는 `Frozen`(key = `location.pathname`)의 퇴장 완료를 알려 줄 자식이 없어 '빠지는 중'으로 남는다.
  같은 주소로 다시 오면 같은 key 라 그 남은 것이 되살아나고, 그 안의 시트 화면은 `open=false` 상태 그대로다.
- 제안: `OverlayOutlet` 이 이미 닫힌 자식은 바로 지우거나(예: 안쪽 오버레이가 닫힘을 알리면 `safeToRemove`), key 를 방문마다 다르게(`location.key`). 문서의 권하는 방식도 같이 확인.
- 그 사이에는: 채팅 탭의 ← 는 시스템 뒤로 가기와 같게 주소부터 되돌린다(`NewChatSheet.tsx`). 다시 열기가 되고, 대신 움직임 시작이 약 0.06초 늦다. 고쳐지면 권하는 방식으로 되돌려도 된다.

## 7. data: 채팅 목록 더미 6곳을 다시 지음(2차 개인정보 점검) — seed.test.ts 기대값·SEED_VERSION — 처리됨(총괄: seed.test 기대값 6개 방, SEED_VERSION 5, team-2 이름의 & 뺌)

- 무엇을 바꿨나: `app/src/data/seed/chats.ts`(chats 담당 더미 파일)에서 기준 문장의 짜임·말투를 따라 쓴 값을 새로 지었다. 줄 수·말줄임 모양은 그대로다.

  | 방 id | 칸 | 새 값 |
  |---|---|---|
  | `direct-b` | 미리보기 | `오` |
  | `team-1` | 미리보기 | `굿` |
  | `direct-c` | 미리보기 | `사진 잘 받았어!` |
  | `store-sale` | 이름 | `오늘의 추천 상품 한 번 보세요🛍\uFE0F`(한글 12 + 빈칸 5 + 그림 문자, 잘리지 않음) |
  | `store-sale` | 미리보기 | `이번 주 새 상품 안내드려요\n편하실 때 둘러보세요`(2줄) |
  | `teacher-b` | 미리보기 | `고생 많으셨어요!` |
  | `team-2` | 이름 | `[주말 풋살 축구 동호회 연락방]`(그래도 "…" 로 잘림) |

  바꾸기 전 값은 기준 문장을 따라 쓴 것이라 여기에 다시 적지 않는다(seed.test.ts 138~147줄에 남아 있다).

- 부탁:
  1. `app/src/data/seed.test.ts` 138~147줄의 기대값을 위 "새 값" 으로(줄 수 표 `direct-b` 1 · `team-1` 1 · `direct-c` 1 · `store-sale` 2 · `teacher-b` 1 · `team-2` 1 은 그대로 맞다).
     지금 `npm --prefix app run test` 에서 이 6개 방의 기대값 때문에 seed.test.ts 가 실패한다.
  2. `SEED_VERSION` 올리기(이미 저장소가 있는 브라우저에 새 더미가 들어가게).
  3. `docs/api/data.md` 311줄·`docs/requests/data.md` 65줄의 `team-2` 이름(`&` 빠짐).
- 확인한 것: 바꾼 값으로 찍으면 store-sale 이름은 한 줄에 다 들어가고(그림 문자까지), team-2 이름은 멤버 수 앞에서 "…" 로 잘린다. 검색 "남" 결과에 쓰는 글자는 건드리지 않았다(새 값에 "남" 없음).

## 8. ui: Avatar 의 그림(image) 타일 — 불러오기 실패 · 가장자리 테두리 — 처리됨(2026-12-10, 실패는 옅은 회색 면 #ececec · `rim={false}` prop — docs/requests/ui.md 4)

- 8-1 불러오기 실패: `src` 그림을 못 불러오면 타일 안에 브라우저의 "깨진 그림" 표시가 그대로 그려진다(캡처 도구의 브라우저, 없는 주소 `/assets/chats/does-not-exist.png` 로 시험).
  제안: `<image>` 의 `onError` 에서 기본 아바타(`default`)로 바꾸기. 채팅 목록의 로고는 모두 있는 자산이라 지금 화면에서는 안 보인다.
- 8-2 테두리: 검정 6% 테두리(`Tile` 의 polygon stroke)가 그림 타일에도 그려져, 기준에서 잘라 온 로고(자기 가장자리를 이미 가짐)의 가장자리 한 점이 기준보다 10~13 어둡다.
  예(가장자리 x=30): 선물하기 기준 #dfcd2f · 우리 #d2c12c, 카카오톡 지갑 기준 #b5cae5 · 우리 #aabed8, 목록 광고 줄 로고 기준 #f7f9f7 · 우리 #eaede5(흰 로고라 고리처럼 보임).
  제안: 그림 타일에는 테두리를 빼거나 끄는 props. 한 점 굵기라 겹침 검사 수치에 주는 몫은 작다(따로 재지 않음).

## 9. ui: SubAppBar 제목이 기준보다 1~2 오른쪽 — 처리됨(2026-12-10, 제목 상자 106(잉크 107) · CoachMark 본문 1 내림, chats-new 3.91 → 3.75)

- 무엇이: 새로운 채팅 시트의 머리줄 제목 "새로운 채팅" 잉크가 기준 t104 에서 x 106 부터, 우리 캡처(`chats-new`)에서 108 부터 그려진다(끝은 250 · 251). 글자 시작 x 합격 기준(1)을 넘는다.
- 함께 본 것: 같은 부품을 쓰는 친구 추가 QR 시트도 기준 `friend-add-qr.jpg` 107, 우리 `compare/friend-add/friend-add-qr.shot.png` 108 — 같은 쪽으로 1.
  `SubAppBar.tsx` 주석의 "제목: 시작 x 107" 은 상자 자리(`left-107`)로 쓰였는데, 이 글꼴은 상자 왼쪽 끝 + 1 에서 잉크가 시작한다.
- 제안: 제목 상자를 106 으로(잉크 107). 그러면 두 기준 모두 1 안(t104 는 1, friend-add-qr 은 0). 채팅 쪽은 고칠 것이 없다.
- 덧붙여(같은 캡처, 합격 기준 경계): 팀채팅 안내(`CoachMark`) 본문 두 줄이 기준보다 약 1.07 위(겹쳐 맞춰 잰 값). 제목·"더 알아보기" 는 0.4~0.6 안.

## 10. data: 2차 개인정보 재점검으로 바꾼 더미와, 명세·검사 명세에 남은 호칭 표기 (2026-12-10) — 처리됨(2026-12-10, 명세 2.4 표 20·23번 줄·t077 줄 목록·가림 목록과 chats.json 가림 칸 why 세 곳을 호칭 없이 "[이름 10자]"·"1:1 줄" 로 고침)

- 바꾼 더미(`seed/chats.ts`, SEED_VERSION 6. 옛 값은 적지 않는다): 1:1 상대 `윤재민`(direct-a, 2번 줄)·`민서 엄마`(teacher-a, 20번 줄)·`피아노 학원`(teacher-b, 23번 줄), `group-club` 이름 `주말 보드게임 모임`(7번 줄), `team-1` 이름 `배드민턴 번개`(9번 줄). 점검(docs/audit/before-edit.json byPkg.chats, from audit-privacy-2)이 기준 이름의 짜임(기호 배열·머리 글자·호칭·괄호)을 따른다고 짚은 값이다. room id(`teacher-a` 등)는 그대로다.
- 7·9번 줄 제목은 "제목 + 멤버 수(+ 알림 끔)" 가 가림 칸 안에 든다(잰 잉크: 7번 x 144..416 ⊂ 가림 140..460, 9번 x 184..428 ⊂ 가림 182..462). `node tools/check.mjs chats`(02:39): 3.40 · 6.05 · 4.46 · 6.09 · 5.72 · 3.75 · 5.03 · 0.25 · 4.04 · 0.64 — 편집 전 기준 값과 같거나 낮다.
- 명세 4절 표의 "기준의 형태" 칸(2·5·7·8·9·13·19·20·23·27번 줄)은 data 가 글자 수·줄 수만 남기게 고쳤다(4절 아래에 더미 쪽 조건 두 줄을 더함).
- 부탁(chats 구역): 4절 밖에 기준 줄의 호칭이 남아 있다. `docs/spec/chats.md` 2.4 표 20·23번 줄(333·336행)의 "[이름 + 호칭, 10자]" 꼴 표기 → `[이름 10자]`, 같은 명세 192행(t077 줄 목록)·593·595·613·618행(가림 목록)의 호칭 표기와 `tools/specs/chats.json` 가림 칸 `why` 세 곳(34·36·76행)의 "1:1(호칭) 줄" → "1:1 줄" 처럼 호칭 없이. 기준 이름의 일부(호칭)를 알려 주고, 앞선 더미가 그것을 따르게 된 원인이었다(행 번호는 2026-12-10 03시 무렵 기준).

## 11. chats: "안읽음" 칩 숫자를 `useChatsBadgeCount()` 로, `badgeGap: 9` 지우기 (chrome, 2026-12-10) — 처리됨(2026-12-10, ChatsTab 이 useChatsBadgeCount() 를 쓰고 badgeGap·그 주석을 지움, 겹침 값 그대로)

- 무엇을: `screens/chats/ChatsTab.tsx` 에서
  - `const unread = useTabBadges((s) => s.chats)` → `const unread = useChatsBadgeCount()`(`import { useChatsBadgeCount } from '@/components/chrome/tabBadgeValues'`). 그리는 줄(`unread > 0 && <CountBadge count={unread} />`)은 그대로.
  - "안읽음" 칩의 `badgeGap: 9` 와 그 주석을 지운다 — `ChipTabs` 의 기본값이 9(chats.jpg "안읽음")가 되었다(docs/api/chrome.md "ChipTabs").
- 왜: 칩 숫자는 하단 채팅 배지와 늘 같은 수다(chats.jpg 둘 다 124). 편집 메뉴 "탭 배지"에서 채팅 숫자를 직접 정하면 칩도 그 숫자를 보여야 하고,
  `useChatsBadgeCount()` 는 앱을 막 켠 첫 그림부터 맞는 숫자를 준다. `useTabBadges((s) => s.chats)` 는 탭 틀이 effect 로 적어 주는 복사본이라 첫 그림에서 0(칩 배지가 한두 프레임 늦게 나타남)이다.
- 그 사이에는: 지금 코드도 동작한다 — chrome 이 `useTabBadges` 의 `chats` 를 "보이는 채팅 배지 숫자"(직접 정한 숫자 포함)로 채워 두었다(2026-12-10 확인: 시트에서 1500 저장 → 하단·칩 모두 "999+"). 평소 그림은 바뀌지 않는다(값·간격 같음).
