# 쇼핑 탭(shop) 사용법

쇼핑 탭은 `/shop` 이다. 잰 값·근거는 `docs/spec/shop.md`, 편집 부품 쓰는 법은 `docs/api/edit.md`,
화면 내용 저장(`useContent`·`readContent`·`setContent`)은 `docs/api/data.md` E2~E4. 다른 담당에게 할 일은 `docs/requests/video3-shop.md`.

## 1. 주소와 칩

| 주소 | 본문 | 기준 |
|---|---|---|
| `/shop` | 홈 칩(카드 줄 · 오늘의 PICK · 아이콘 판 · 오늘특가 · Today's Brand · 추천 딜 · For me · 바닥글) | 스크린샷3 #23~#26, 영상3 k036~k062 |
| `/shop?tab=pomi` | 포미위크 칩(그림 두 장 자리) | video1 t133·t134 |

- 탭을 열면 홈이 선택되어 있다(영상3 k037). 랭킹·톡딜위크·나에게 선물 칩은 누른 장면이 없어 아무 일도 없다.
- 칩 이름과 "쿠폰" 표 글자는 내용 키 `shop.chips`(3절). 편집 모드에서는 칩 줄 오른쪽 연필로 시트를 연다(칩을 누르는 원래 동작은 그대로).
- 상단바(검색·MY·설정)는 chrome 담당. 쇼핑은 `MainAppBar` 에 단추 세 개를 넘길 뿐이다.

## 2. 파일 (`app/src/screens/shop/`)

| 파일 | 내보내는 것 · 하는 일 |
|---|---|
| `ShopTab.tsx` | `ShopTab()` — 탭 화면(상단바 · 칩 줄 · 본문). `shopPhase` 플래그로 불러오는 단계를 고른다. 칩 글자는 `shop.chips`(칩 줄을 `<Editable mode="badge">` + `<div>` 로 감쌈) |
| `shopFlags.ts` | `readShopPhase(): ShopPhase` · `readShopToastMode(): ShopToastMode` · `readGroceryMode(): GroceryMode` · `readShopNextDeals(): ShopNextDeals` (4절) |
| `LoadingSpinner.tsx` | `LoadingSpinner()` — 도는 원(지름 74.7, 선 7.5, #141414, 465°/초) |
| `PomiWeekPanel.tsx` | `PomiWeekPanel()`, `SHOP_POMI_KEY` — 포미위크 본문(그림 두 장 자리, 편집으로 넣기) |
| `format.ts` | `formatCount(n)` "1,234" · `formatWon(n)` "25,500원" |
| `icons.tsx` | `InfoIcon` `ShareIcon` `HeartOutlineIcon` `CouponPercentIcon` `PlayTriangleIcon`(33x37.5) `ChevronRightIcon` `DownloadIcon`(26x28) `WishHeartIcon` `ShareCoinIcon`(44x44, 공유 동전 ₩) `BoltIcon`(16x24, 내일출발 번개) (모두 `SVGProps`) |
| `home/ShopHomePanel.tsx` | `ShopHomePanel({ skeleton?: boolean })` — 홈 본문 전체(구역 차례와 사이 간격, 페이지 바탕) |
| `home/ShortcutCards.tsx` | `ShortcutCards({ skeleton })` — 최근 본 상품 · 찜한 상품 카드 줄 |
| `home/TodayPick.tsx` | `TodayPick()` — 오늘의 PICK(불러오는 중에도 사진이 보임). 둘째 카드(`shop-pick-next`)는 사진 위에 알약·말풍선·이름·최대혜택가·값 줄을 코드로 그린다(`ShopPick.next*`) |
| `home/ShortcutIcons.tsx` | `ShortcutIcons({ skeleton? })` — 아이콘 다섯 칸 + 톡딜 칸 위 말풍선 + 장보기 그림 교대. 이름·그림·말풍선 글자는 `shop.icons`(빈 그림 = 빈칸, 빈 말풍선 = 없음) |
| `home/TodayDeals.tsx` | `TodayDeals({ skeleton })` — 오늘특가 |
| `home/TodayBrand.tsx` | `TodayBrand({ skeleton })` — Today's Brand(쿠폰 띠의 남은 시간이 1초마다 준다), 끝 구분 띠 |
| `home/RecommendedDeals.tsx` | `RecommendedDeals({ skeleton })` — 나를 위한 추천 딜 목록, 중간에 For me, 첫 재생 카드로 토스트. For me 뒤 카드 묶음(`shop-next-deals`, `data-state` = `ready`·`blank`·`skeleton`)은 `shopNextDeals` 플래그일 때만 불러오는 모습 |
| `home/DealCard.tsx` | `DealCard({ deal, badgeImage?, mediaRef?, skeleton? })` — 추천 딜 카드 하나. `skeleton` 이면 사진 자리만 회색이고 톡딜위크 원 표를 그리지 않는다(영상3 f2388~f2426)(값 모양 세 가지, 꼬리표 · 짙은 꼬리표(번개 + 첫 낱말 굵은 기울임), LIVE 혜택, 흰 꼬리표, 재생 단추, 톡딜위크 원 표, 사회적 증거, 공유·찜, 공유 동전 → 말풍선). `shareReward > 0` 인 카드는 줄이 화면에 다 들어오고 0.7초 뒤 한 번: 공유 단추 → 도는 동전 → 0.43초 뒤 말풍선(남음) → 1.64초 뒤 공유 단추로 돌아옴 |
| `home/ForMe.tsx` | `ForMe({ forMe, skeleton })` — "매일 새로운 발견, For me". 카드 그림이 비면 사진 자리만 빈 자리(#767676 — 흰 제목이 얹힘, 총괄 결정)이고 꼬리표·제목·구매하기는 그린다. `skeleton`(`shopPhase=skeleton`)일 때만 영상의 불러오는 중 모습(회색 카드 + 꼬리표, 제목·구매하기 없음) |
| `home/ShopFooter.tsx` | `ShopFooter()` — 바닥글(회사 정보, 고정 문구) |
| `home/SectionTitle.tsx` | `SectionTitle({ title, info?, testId? })` — 구역 제목 32u + ⓘ |
| `home/ShopImage.tsx` | `ShopImage({ src, className, placeholder, alt?, skeleton?, underWhite?, style? })` — 사진 한 장. 비었거나 `skeleton` 이면 회색 자리(`placeholder` 색, `data-testid="shop-image-placeholder"`). `underWhite`(흰 글자가 위에 얹히는 사진 — For me 카드 · PICK 둘째 카드)면 사진이 없을 때 #767676(총괄 결정). `skeleton` 일 때는 `underWhite` 여도 `placeholder` 색(불러오는 중에는 흰 글자가 없다) |
| `home/useVideoDataToast.ts` | `useVideoDataToast(media)` — 재생 카드 그림이 다 보이고 0.6초 뒤 토스트(3.04초) 한 번 |
| `home/content.ts` | 내용 키 · 타입 · 맞추기 함수(3절) |
| `home/defaults.ts` | 기본 내용(`SHOP_RECENT` `SHOP_WISH` `SHOP_PICK` `SHOP_TODAY` `SHOP_BRAND` `SHOP_DEALS` `SHOP_FORME` `SHOP_ICONS` `SHOP_CHIPS`) |
| `home/shopSheets.ts` | 편집 시트 `openRecentSheet` `openWishSheet` `openPickSheet` `openTodaySheet` `openBrandSheet` `openDealsSheet` `openForMeSheet` `openSectionsSheet` `openIconsSheet` `openChipsSheet`, 읽기 `readIcons(): ShopIcons` `readChips(): ShopChips`(null 이면 기본값) |
| `home/colors.ts` | 글자색 클래스(`DISCOUNT_TEXT` `TALKDEAL_TEXT` `GRAY_TEXT` `SOCIAL_TEXT` …, 값은 스크린샷3·영상3 에서 잼) |
| `home/content.test.ts` | 맞추기 함수 · 기본 목록 · 숫자 표기 테스트 |
| `home/ForMe.test.tsx` | For me 카드: 그림이 비어도 꼬리표·제목·구매하기, `skeleton` 이면 꼬리표만, 빈 자리 색(#767676 · 불러오는 중 #f4f4f4) |
| `home/RecommendedDeals.test.tsx` | 다음 묶음: 기본은 다 보임, `shopNextDeals=blank` 면 자리만(`invisible`), `skeleton` 이면 사진 회색 · 원 표 없음(For me 앞 카드는 그대로). `@/app/flags` 를 `vi.mock` 으로 바꿔 끼운다 |

## 3. 내용 키(편집 모드로 바꾸는 것)

모든 키는 `useContent(key, 기본값)` 으로 읽고, 값이 `null` 이면 그 구역을 숨긴다(아이콘 판 시트의 "구역 보이기/숨기기" 단추로 여는 "구역" 시트로 되돌림).
`shop.icons` · `shop.chips` 는 숨기기가 없다(`null` 이 저장돼 있어도 기본값). 칸을 더한 키는 `coerceLike({ ...기본값, ...저장값 }, 기본값)` 으로 읽어 예전 판에 없던 칸만 기본값이 된다.
그림 칸은 자산 경로 또는 편집에서 고른 사진(`'img:<id>'`). 빈 글자면 같은 크기의 회색 자리.

| 키 | 타입 | 내용 | 시트 testId |
|---|---|---|---|
| `shop.recent` | `ShopRecent` | 최근 본 상품 사진 세 장 | `edit-sheet-shop-recent` |
| `shop.wish` | `ShopWish` | 찜한 상품(사진 · 이름 · 할인율 · 값) | `edit-sheet-shop-wish` |
| `shop.pick` | `ShopPick` | 오늘의 PICK 첫 카드(사진 · 톡딜가 · 원가 · 값 · 최대혜택가 · 이름) + 둘째 카드 그림(`nextImage`)과 글자: `nextBadge`(알약 "3,922개 주문") `nextTag`(말풍선 "톡딜위크") `nextName` `nextMaxBenefit`(큰 값 글자 "21") `nextLabel`("톡딜가") `nextPrice`(원, 0 이면 값 없음) `nextOriginal`(취소선 원가 글자, 보이는 데까지) | `edit-sheet-shop-pick` |
| `shop.today` | `ShopToday` | 날짜 둘 + 카드 목록(사진 · 한정 수 · 이름 · 상태 · 보는 사람 수 · 꼬리표) | `edit-sheet-shop-today` |
| `shop.todayBrand` | `ShopBrand` | 쿠폰 글자 · 남은 시간(초) · 브랜드 칩 둘 · 상품 카드 목록 | `edit-sheet-shop-brand` |
| `shop.deals` | `ShopDeals` | `{ badgeImage, items: ShopDeal[] }` — 톡딜위크 원 표 그림 + 추천 딜 카드 목록 | `edit-sheet-shop-deals` |
| `shop.forMe` | `ShopForMe` | 끼우는 자리(추천 딜 몇 개 뒤) · 칩 셋(위 줄 · 이름) · 꼬리표("선공개") · 카드 둘(그림 · 제목) | `edit-sheet-shop-forme` |
| `shop.pomi` | `{ promo, tabs }` | 포미위크 그림 두 장 | `edit-sheet-shop-pomi` |
| `shop.icons` | `ShopIcons` | 아이콘 판: `<gift|talkdeal|live|grocery|forme>Label` · `…Icon`(60x57) · `groceryIcon2`(장보기 둘째 그림, 비면 첫 그림만) · `tooltip`(톡딜 칸 위 말풍선, 비면 없음) | `edit-sheet-shop-icons`(`…-action-1` = 구역 보이기/숨기기) |
| `shop.chips` | `ShopChips` | 칩 이름 `home` `ranking` `pomi` `talkdeal` `gift` + `talkdealBadge`(톡딜위크 뒤 노란 표, 비면 없음) | `edit-sheet-shop-chips` |
| (구역 보이기) | — | 위 키들의 `null` ↔ 기본값(`shop.icons` · `shop.chips` 제외) | `edit-sheet-shop-sections` |

`ShopDeal` 칸: `id` `image` `live`(LIVE 혜택) `play`(재생 단추) `badge`(톡딜위크 원 표) `cornerLabel`(그림 왼쪽 위 흰 꼬리표, 예 "단독")
`tag` `tagDark`(이름 위 꼬리표) `name` `kind`(`plain` · `discount` · `talkdeal`) `rate` `price` `from`("~") `original` `freeShipping`
`maxBenefit` `benefitLabel` `social`(`orders` · `viewers` · `sold`) `count` `shareReward`(공유 말풍선 금액, 0 이면 없음).

맞추기: `coerceLike(value, shape)`(형이 다르면 빈 값, 수는 0 이상 정수), `sanitizeToday` `sanitizeBrand` `sanitizeDeals`(모르는 값 모양 → `plain`,
모르는 아래 줄 → `orders`, 겹친 id 는 새로 짓기, 예전 판에 없던 칸은 빈 값). For me 는 예전 판(칸 셋)이면 빠진 칸만 기본값으로 채운다.

## 4. 검수용 플래그(`tools/specs/*.json` 의 `flags`, 또는 주소 `?flags=이름:값`)

| 플래그 | 값 | 뜻 |
|---|---|---|
| `shopPhase` | `ready`(기본) · `spinner` · `blank` · `skeleton` | 불러오는 단계: 도는 원(f1417) / 칩까지 있고 본문 빈칸(f1451) / 사진 자리만 회색(f1460, PICK 사진은 보임) |
| `shopToast` | 없음(기본: 영상의 때) · `true`(계속 떠 있음) · `false`(띄우지 않음) | "와이파이 환경이 아닌 경우…" 토스트 |
| `shopGrocery` | `auto`(기본: 1.43초마다 교대) · `basket` · `z` | 장보기 아이콘 그림(#23 바구니 · #24 Z) |
| `shopNextDeals` | `ready`(기본) · `blank` · `skeleton` | 추천 딜 목록 끝 For me 뒤 카드 묶음을 불러오는 모습: 자리만 있고 안 그림 — 맨 아래까지 내리면 바닥글 위가 흰 빈칸(f2384~f2387) / 사진 자리만 회색 · 원 표 없음(f2388~f2426, f2458~f2467) |

## 5. testId

- 구역: `shop-home` `shop-home-recent` `shop-home-wish` `shop-home-pick` `shop-pick-next`(PICK 둘째 카드) `shop-home-icons` `shop-home-today` `shop-home-brand` `shop-home-deals` `shop-home-forme` `shop-home-footer` `shop-pomi` `shop-spinner`
- 항목: `shop-icon-<gift|talkdeal|live|grocery|forme>` `shop-grocery-<basket|z>` `shop-today-<id>` `shop-brand-<id>` `shop-brand-coupon` `shop-brand-countdown` `shop-deal-<id>` `shop-next-deals`(For me 뒤 카드 묶음, `data-state`) `shop-forme-card-<1|2>` `shop-image-placeholder`
- 칩·상단바: `shop-chip-<home|ranking|pomi|talkdeal|gift>` `shop-search` `shop-my` `shop-settings`

## 6. 확인하는 법

```sh
node tools/check.mjs shop                       # 스크린샷3 #23~#26 + 영상3 프레임 캡처 10장(docs/spec/shop.md 9절)
node tools/shot.mjs shop out.png --empty --flags "shopPhase=skeleton"
# For me 첫 카드 제목 바꾸기(카드를 누르면 For me 시트. 그림이 비어도 제목·구매하기가 보인다)
node tools/shot.mjs shop out.png --wait 500 --eval "document.querySelector('[data-testid=shop-home-forme]').scrollIntoView()" --wait 600 \
  --eval "window.__editMode.set(true)" --wait 300 --click "[data-testid=shop-forme-card-1]" --wait 900 \
  --type "[data-testid=edit-text-title1]=>새 제목" --click "[data-testid=edit-sheet-shop-forme-save]" --wait 900
# For me 그림 넣기(시트의 그림 칸과 같은 길: putImage → 'img:<id>' → setContent). 검사 캡처 v3-forme-photo 가 이렇게 한다
node tools/shot.mjs shop out.png --wait 500 --eval "(async () => { const e = window.__talkEdit; const k = document.createElement('canvas'); k.width = 8; k.height = 8; k.getContext('2d').fillRect(0, 0, 8, 8); const blob = await new Promise((r) => k.toBlob(r)); await e.setContent('shop.forMe', { image1: await e.putImage(blob) }) })()" --wait 400
# For me 첫 칩 이름 바꾸기
node tools/shot.mjs shop out.png --eval "window.__editMode.set(true)" --wait 300 \
  --click "[data-testid=shop-home-forme] [aria-label='쓰리타임즈 ACC']" --wait 900 \
  --type "[data-testid=edit-text-chip1]=>새 이름" --click "[data-testid=edit-sheet-shop-forme-save]" --wait 900
# 아이콘 판: 말풍선 · 첫 칸 이름
node tools/shot.mjs shop out.png --eval "window.__editMode.set(true)" --wait 400 --click "[data-testid=shop-home-icons]" --wait 900 \
  --type "[data-testid=edit-text-tooltip]=>쿠폰 받기" --type "[data-testid=edit-text-giftLabel]=>선물" \
  --click "[data-testid=edit-sheet-shop-icons-save]" --wait 900
# 칩 이름 · 쿠폰 표(칩 줄 오른쪽 연필)
node tools/shot.mjs shop out.png --eval "window.__editMode.set(true)" --wait 400 --click "[aria-label='쇼핑 칩 편집']" --wait 900 \
  --type "[data-testid=edit-text-home]=>홈 화면" --type "[data-testid=edit-text-talkdealBadge]=>NEW" \
  --click "[data-testid=edit-sheet-shop-chips-save]" --wait 900
# PICK 둘째 카드 글자
node tools/shot.mjs shop out.png --eval "window.__editMode.set(true)" --wait 400 --click "[data-testid=shop-pick-next]" --wait 900 \
  --type "[data-testid=edit-text-nextName]=>새 이름" --click "[data-testid=edit-sheet-shop-pick-save]" --wait 900
# PICK 둘째 카드 사진을 지웠을 때(흰 글자 아래 빈 자리 #767676)
node tools/shot.mjs shop out.png --wait 500 --eval "window.__talkEdit.setContent('shop.pick', { nextImage: '' })" --wait 600
# 다음 묶음 불러오는 모습(검사 캡처 v3-next-blank · v3-next-skeleton)
node tools/shot.mjs shop out.png --flags "shopNextDeals=blank" --wait 500 --scrollY 99999 --wait 800 --scrollY 99999 --wait 600
node tools/shot.mjs shop out.png --flags "shopNextDeals=skeleton" --wait 500 --eval "document.querySelector('[data-testid=shop-deal-ribs]').scrollIntoView()" --wait 600
```
