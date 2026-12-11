# 더보기 탭(more) 사용법

더보기 탭은 `/more` 다. 칩 셋(홈·지갑·게임)은 주소의 `?tab=` 으로 고른다. 잰 값·근거는 `docs/spec/more.md`, 편집 부품 쓰는 법은 `docs/api/edit.md`,
화면 내용 저장(`useContent`·`setContent`)은 `docs/api/data.md` E2~E4. 다른 담당에게 할 일은 `docs/requests/video3-more.md`.

## 1. 주소와 칩

| 주소 | 본문 | 기준 |
|---|---|---|
| `/more` | 홈(pay 띠 · 서비스 그리드 · 광고 · 카카오 나우 · 날씨 · 채널 광고) | 스크린샷3 #27~#31 |
| `/more?tab=wallet` | 지갑(공지 · 내 카드 · 카드 묶음) | 영상3 f2966 |
| `/more?tab=game` | 게임(배너 · 인기 게임 · 장르 · 게임 카드) | 영상3 f3013 |

- `parseMoreTab(value: string | null): 'home' | 'wallet' | 'game'` (`screens/more/moreTabs.ts`) — 모르는 값·없는 값은 `'home'`.
- 칩을 누르면 `useNavigateOnce` 로 새 기록을 연다(홈은 `?tab=` 을 지움). 상단바 톱니는 `/settings`, 검색은 `/search`, 스캔은 자료 없음.

## 2. 파일 (`app/src/screens/more/`)

| 파일 | 내보내는 것 · 하는 일 |
|---|---|
| `MoreTab.tsx` | `MoreTab` — 탭 화면(상단바·칩·본문). 플래그를 읽어 불러오는 중 모습을 고른다(4절) |
| `MoreSpinner.tsx` | `MoreSpinner()` — 지갑·게임 칩을 막 연 순간의 도는 원(바깥 지름 75, 선 6, 영상3 에서 잰 한 바퀴 1.102초). 쇼핑 묶음 것을 쓰지 않으려고 여기 둔다 — 공용으로 옮겨 달라는 요청 `docs/requests/video3-more.md` 5 |
| `MoreHome.tsx` | `MoreHome({ loading?: boolean })` — 홈 본문(`loading` = 영상3 k063 모습), `MoreLoading()` — 앱 시작 직후 모습(video1 t001) |
| `PayBar.tsx` | `PayBar({ middleLabel?: string, hideBarcode?: boolean })` — pay 띠. 잔액은 `PAY_BALANCE`(0원) 고정 |
| `ServiceGrid.tsx` | `ServiceGrid({ loading?: boolean })` — 4열 × 3줄 × 3쪽 그리드(옆으로 끌어 넘김). 칸이 하나도 없는 쪽은 그리지 않고(편집 모드에서는 빈 쪽을 그려 눌러 채운다), 모든 쪽이 비면 그리드와 위 여백 23 이 빠진다 |
| `useSwipePager.ts` | `useSwipePager(pageCount)` → `{ position, page, bind }`(`bind` = 포인터 손잡이 넷, 넘기는 판에 펼쳐 준다) — 그리드 쪽 넘김(포인터 끌기, 놓은 뒤 영상에서 잰 0.333초 곡선). 앞뒤 어느 쪽으로든 한 번에 한 쪽(뒤로 끄는 모습은 앞으로의 것을 거울로 — 미확인). `pageCount` 가 줄면 끝 쪽으로 당긴다 |
| `AdCard.tsx` · `ProductsAd.tsx` | `AdCard({ loading?: boolean })` — 동영상 광고(재생 전·재생 중·멈춤) 또는 상품 추천 광고. `ProductsAd({ ad, loading })` |
| `NowSection.tsx` | `NowSection({ loading?: boolean, afterProductsAd?: boolean })` — "카카오 나우" 카드 2열. `afterProductsAd` = 광고가 상품 추천 모양일 때 위 여백 51(평소 54). 카드가 없으면 편집 모드에서만 제목을 그린다(눌러 채움) |
| `WeatherCard.tsx` | `WeatherCard()`, `WeatherCardPlaceholder()`(불러오는 중의 빈 날씨 카드) |
| `ChannelAdCard.tsx` | `ChannelAdCard()` — 채널 추가 광고 |
| `WalletView.tsx` · `walletCards.ts` · `walletIcons.tsx` | `WalletView()` — 지갑 칩. `WALLET_CARDS`·`WALLET_NOTICE`(고정값), `WalletCardIcon({ kind })` 외 아이콘. `kind` 다섯(`cert` 인증서 방패 · `gov` 정부 상징 · `bubble` 예약하기 말풍선 · `channel` 채널 "Ch" · `envelope` 전자문서 봉투) 모두 그림 없이 같은 크기의 빈 자리 #e9e9e9(서비스 로고·아이콘이라 따라 그리지 않음, 편집 불가 — 스크린샷 필요. 말풍선·"Ch"·봉투는 통합 2026-12-11 후속에서 코드 SVG → 빈 자리, docs/spec/more.md 3절) |
| `GameView.tsx` · `gameIcons.tsx` | `GameView({ stage?: GameStage })`, `type GameStage = 'blank' \| 'partial'` — 게임 칩과 그려지는 차례 |
| `ImageSlot.tsx` | `ImageSlot({ src?, className, testId?, underWhite? })` — 그림 자리. `src` 가 없으면 빈 자리 색 `SLOT_COLOR`(#e9e9e9). `underWhite`(흰 글자·흰 그림이 위에 얹히는 자리 — 게임 배너, 멈춘 동영상 광고)면 `SLOT_COLOR_UNDER_WHITE`(#767676, 총괄 결정). 그림이 있으면 어느 쪽이든 그림을 그린다. `'img:<id>'` 도 받는다(`useImageSrc`) |
| `content.ts` | 내용 기본값·형(`MORE_AD`, `WEATHER`, `CHANNEL_AD`, `GAME`, 형 `MoreAd`·`Weather`·`ChannelAd`·`GameContent`·`GameBanner`·`VideoAdState`·`ProductItem`), `MORE_CONTENT_KEY`, `PAY_BALANCE`, `formatWon(amount)` |
| `services.ts` · `nowCards.ts` | `SERVICE_PAGES`·`SERVICES_PER_PAGE`(12)·`serviceIcon(key)`·`LOADING_HIDDEN_ICONS`, `NOW_CARDS`(형 `ServiceItem`·`NowCard`) |
| `sanitize.ts` | `sanitizeServicePages`·`sanitizeAd`·`sanitizeNowCards`·`sanitizeWeather`·`sanitizeChannelAd`·`sanitizeGame` — 저장값을 화면이 믿고 쓸 꼴로(없거나 형이 다른 칸만 기본값). `storeServicePages`·`storeAd`·`storeNowCards`·`storeWeather`·`storeChannelAd`·`storeGame` — 저장할 꼴(지운 그림 = `''`). `LIST_MAX` — 목록마다 넣을 수 있는 수 |
| `useMoreContent.ts` | `useServicePages`·`useMoreAd`·`useNowCards`·`useWeather`·`useChannelAd`·`useGame` — `useContent` + 다듬기 |
| `moreSheets.ts` | 편집 시트: `openServicePageSheet(page)`·`openAdSheet()`·`openNowCardsSheet()`·`openWeatherSheet()`·`openChannelAdSheet()`·`openGameSheet()` |
| `moreTabs.ts` | `parseMoreTab`, 형 `MoreTabKey` |
| `icons.tsx` | 홈 아이콘(바코드·조준·재생 삼각형 등) |
| `more.test.ts` | 칩 주소·돈 고정·다듬기(key 로 찾는 기본값·겹친 key·JSON 을 거친 지운 그림·최대 수)·기본값 시험 |
| `slots.test.tsx` | 빈 자리 색(기본 #e9e9e9 · 흰 글자 자리 #767676 · 그림이 있으면 그림)과 지갑 방패·정부 상징이 그림 없는 빈 자리인지 시험 |

## 3. 화면 내용(편집 모드) — `useContent` 키

편집 모드를 켜면(숨은 트리거·알약 — `docs/api/edit.md`) 아래 자리를 눌러 시트를 연다. 기본값은 코드에 있고 바꾼 값만 저장소 `content` 표에 남는다.
시트마다 "기본값으로"(`resetContentAction`)가 있다. 편집 모드를 끄면 화면은 평소와 같은 요소를 그린다(`Editable` 은 감싸는 요소를 만들지 않음).

| 키(`MORE_CONTENT_KEY`) | 형 · 기본값 | 누르는 곳 | 시트(testId) | 바꾸는 것 |
|---|---|---|---|---|
| `more.services` | `ServiceItem[][]`(3쪽, 쪽마다 12칸까지) · `SERVICE_PAGES` | 그리드의 그 쪽(칸이 없는 빈 쪽도) | `more-services-sheet` | 칸 목록(추가·순서·빼기): 이름, 그림(66 × 66), 빨간 점 |
| `more.ad` | `MoreAd` · `MORE_AD` | 광고 카드(`more-ad`) | `more-ad-sheet` | 광고 모양(동영상/상품 추천), 동영상 모습(`state`: poster·playing·paused), 진행 막대 길이, 제목·버튼 글, 재생 전/재생 중 그림, 상품 추천 제목·상품 3칸(설명·그림)·광고주 이름·로고 |
| `more.nowCards` | `NowCard[]`(12장까지) · `NOW_CARDS` | "카카오 나우" 제목·카드(`more-now`) | `more-now-sheet` | 카드 목록: 제목 두 줄, 설명, 설명 굵게, 글자 자리(보통/공지), 바탕·테두리 색, 아래 그림 |
| `more.weather` | `Weather` · `WEATHER` | 날씨 카드(`more-weather`) | `more-weather-sheet` | 지역, 지금 기온(−99~99)·그림, 예보 둘의 이름·기온·그림 |
| `more.channelAd` | `ChannelAd` · `CHANNEL_AD` | 채널 광고(`more-channel-ad`) | `more-channel-sheet` | 동 이름(파란 글자), 업종, 제목, 가게 이름, 가게 사진 |
| `more.game` | `GameContent` · `GAME` | 게임 배너(`more-game-banners`)·인기 게임 칸 | `more-game-sheet` | 배너 2장(이름·소개·BEST·배너 그림·게임 아이콘), 쪽 표시 점 수(1~10), 인기 게임 제목, 장르 목록(첫째가 선택 모양), 게임 카드 글·그림 |

```ts
type MoreAd = {
  kind: 'video' | 'products'
  state: 'poster' | 'playing' | 'paused'
  poster?: string; playingImage?: string      // 자산 경로 또는 'img:<id>', 지우면 빈 자리
  progress: number                             // 재생 중 진행 막대(0~660 u)
  title: string; button: string                // 동영상 아래 띠
  headline: string; products: { caption: string; image?: string }[]  // 상품 추천(3칸)
  advertiser: string; advertiserLogo?: string
}
type Weather = { region: string; now: { temp: number; icon?: string }; forecasts: { label: string; temp: number; icon?: string }[] }
type ChannelAd = { area: string; category: string; title: string; shopName: string; shopImage?: string }
type GameContent = {
  banners: { title: string; description: string; image?: string; icon?: string; best: boolean }[]  // 2장까지
  dotCount: number; sectionTitle: string; genres: string[]; card: { image?: string; players: string }
}
```

- 코드에서 값을 넣을 때(검수·캡처): `window.__talkEdit.setContent('more.ad', { state: 'playing' })` — 빠진 칸은 기본값으로 채워진다(`sanitize…`).
- **그림 칸**: 저장값에 칸이 있으면 그 값(`''` = 지운 그림 = 빈 자리), 칸이 아예 없으면 기본 그림. 시트는 지운 그림을 `''` 로 저장한다(`store…`) —
  `undefined` 로 두면 백업 파일(JSON)에서 칸이 사라져 되살릴 때 기본 그림이 돌아온다.
- **목록 항목의 기본값은 `key` 로 찾는다**(서비스 칸·나우 카드). 새 항목(`newItem`)은 새 `key` 에 그림 `''` 라 어떤 기본 그림도 물려받지 않는다.
  `key` 가 없는 항목(코드로 넣은 일부 값)만 같은 순번의 기본 항목으로 채운다. 게임 배너는 `key` 가 없어 순번으로 채운다(기본 배너에는 그림이 없다).
- **넣을 수 있는 수**(`LIST_MAX`): 서비스 한 쪽 12 · 상품 3 · 나우 카드 12 · 게임 배너 2 · 장르 10. 시트는 넘으면 저장하지 않고 알림
  ("배너: 2개까지 넣을 수 있습니다(지금 3개). …")을 띄운다. 코드로 넣은 값은 읽을 때 넘는 것을 버린다. 목록 필드의 `max` 는 edit-core 요청(`docs/requests/video3-more.md` 6).
- **비운 구역**(ARCHITECTURE 10.1): 칸이 없는 그리드 쪽·나우 카드 0장·게임 배너 0장·게임 카드 표의 글 `''` 는 평소 화면에서 그리지 않는다.
  편집 모드에서는 빈 그리드 쪽과 "카카오 나우" 제목이 남아 눌러서 다시 채운다(게임 배너는 "인기 게임" 칸으로 같은 시트가 열린다).
- **편집 못 하는 것**(돈·증명서는 모양만): pay 잔액(`PAY_BALANCE = 0`, "0원"), 지갑 칩 전체(`WALLET_CARDS`·`WALLET_NOTICE`). 시트·키가 없다.
- 그림 칸의 처음 값: 스크린샷3 에서 자른 것은 자산 경로, 영상에만 있는 그림(상품·광고주 로고·가게 사진·게임 배너·아이콘·카드)은 빈 자리.

## 4. 검수용 플래그(`getFlag`, 기본은 모두 꺼짐)

| 플래그 | 값 | 모습 | 기준 |
|---|---|---|---|
| `moreLoading` | `true` | 앱 시작 직후 불러오는 중(칩 선택 없음, 설정 점 없음, pay "자산", 빈 날씨 카드) | video1 t001 |
| `moreHomeLoading` | `true` | 홈 칩을 막 연 순간(그리드 그림 일부 없음, 상품 추천 광고 그림 회색, 나우 카드 회색, 바코드 없음) | 영상3 f2639 |
| `moreWalletLoading` | `true` | 지갑 칩 본문 자리에 도는 원 | 영상3 f2938~f2949 |
| `moreWalletStage` | `'white'` | 지갑 칩 본문이 흰색만(원 앞뒤) | 영상3 f2933~f2937 · f2950~f2957 |
| `moreGameLoading` | `true` | 게임 칩 본문 자리에 도는 원 | 영상3 f2976~f2991 |
| `moreGameStage` | `'white'` · `'blank'` · `'partial'` | 흰 본문(원 뒤) / 게임 칩 바탕만 / 배너는 있고 장르 "전체" 하나·카드 그림 전·아이콘·사람 수 표 없음 | 영상3 f2992~f2997 / f2998 / f3002 |

캡처 도구: `"flags": { "moreGameStage": "partial" }`, 브라우저: `/more?tab=game&flags=moreGameStage:partial`.

## 5. 선택자(`data-testid`)

| testId | 자리 |
|---|---|
| `more-search` · `more-scan` · `more-settings` | 상단바 아이콘(톱니 → `/settings`) |
| `more-chip-home` · `more-chip-wallet` · `more-chip-game` | 칩 |
| `more-grid` · `more-grid-dots` | 그리드 넘김 영역 · 쪽 표시 |
| `more-ad` · `more-ad-image` | 광고 카드 · 동영상 그림 |
| `more-now` · `more-weather` · `more-channel-ad` | "카카오 나우" 구역(제목 + 카드) · 날씨 · 채널 광고 |
| `more-wallet` | 지갑 본문 |
| `more-game` · `more-game-banners` · `more-game-dots` · `more-game-card-image` | 게임 본문(`data-stage` = 그리는 차례) · 배너 줄(편집 모드에서 누르면 게임 시트) · 쪽 표시 · 게임 카드 그림 |
| `more-chip-spinner` · `more-spinner` | 지갑·게임을 막 연 순간의 흰 본문 · 그 안의 도는 원(흰 단계에는 없음) |

## 6. 확인하는 법

```sh
node tools/check.mjs more                 # 18개 캡처(docs/spec/more.md 10절)
node tools/check.mjs more --empty         # 빈 계정으로 같은 18개 — 페이지 오류가 없어야 함
# 광고를 '재생 중'으로
node tools/shot.mjs more out.png --eval "window.__talkEdit.setContent('more.ad', { state: 'playing' })" --wait 400
# 편집 모드에서 날씨 시트 열기
node tools/shot.mjs more out.png --scrollY 1597 --eval "window.__editMode.set(true)" --wait 400 --click "[data-testid=more-weather]" --wait 900
# 게임 칩 그리는 중
node tools/shot.mjs "more?tab=game" out.png --flags "moreGameStage=partial"
# 게임 배너에 그림 넣기(빈 자리 #767676 대신 그림이 보이는지)
node tools/shot.mjs "more?tab=game" out.png --eval "(async () => { const e = window.__talkEdit; const k = document.createElement('canvas'); k.width = 8; k.height = 8; k.getContext('2d').fillRect(0, 0, 8, 8); const blob = await new Promise((r) => k.toBlob(r)); await e.setContent('more.game', { banners: [{ title: 'STRIKERS 1945-3', description: '전설의 아케이드 슈팅 3번째\\n시리즈', best: true, image: await e.putImage(blob) }, { title: '프렌', description: '프렌즈를\\n해요', best: false }] }) })()" --wait 600
# 멈춘 광고의 그림을 지웠을 때(흰 재생 삼각형 아래 빈 자리 #767676)
node tools/shot.mjs more out.png --eval "window.__talkEdit.setContent('more.ad', { state: 'paused', poster: '' })" --wait 400 --scrollY 823 --wait 250 --scrollY 572 --wait 250
# 서비스 1쪽: 첫 칸 빼고 새 칸 더해 저장 → 새 칸은 빈 그림 자리
node tools/shot.mjs more out.png --eval "window.__editMode.set(true)" --wait 300 --click "[data-testid=more-grid] ul" --wait 900 \
  --click "[data-testid=edit-list-remove]" --click "[data-testid=edit-list-add]" --click "[data-testid=more-services-sheet-save]" --wait 900
# 지운 그림이 백업을 거쳐도 지운 채인지
node tools/shot.mjs more out.png --eval "window.__editMode.set(true)" --wait 300 --click "[data-testid=more-ad]" --wait 900 \
  --click "[data-testid=edit-image-poster] [data-testid=edit-image-clear]" --click "[data-testid=more-ad-sheet-save]" --wait 900 \
  --eval "(async () => { const b = await window.__talkEdit.exportBackup(); await window.__talkEdit.importBackup(b) })()" --wait 1200
# 그리드 뒤로 넘기기(3쪽 → 2쪽)
node tools/shot.mjs more out.png --drag "600,600,100,600" --wait 800 --drag "600,600,100,600" --wait 800 --drag "100,600,600,600" --wait 800
```

- 시험: `npx vitest run src/screens/more`(app 폴더에서).
- 그림을 파일로 고르는 단계는 playwright 의 `filechooser` 로 한다(`docs/api/edit.md` 11절). 게임 배너 그림을 넣고 저장 → 다시 불러와도 남는 것을 확인했다.
