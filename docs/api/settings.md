# 설정(settings) 사용법

잰 값과 근거는 `docs/spec/settings.md`. 여기는 다른 담당·편집하는 사람이 쓰는 법이다.

## 1. 주소와 파일 (`app/src/screens/settings/`)

- 주소 `/settings` — `app/router.tsx` 가 `SettingsPage` 를 늦게 읽어 그린다(lazy). 더보기 탭 상단바 톱니가 이 주소로 간다.
- ← 는 공용 `useGoBack('/more')`: 앱 안에서 왔으면 한 칸 뒤로, 주소로 바로 열었으면 더보기 탭으로 바꿔 연다(docs/api/app.md).

| 파일 | 내보내는 것 | 하는 일 |
|---|---|---|
| `SettingsPage.tsx` | `SettingsPage()` | 화면 전체: 머리줄(공용 `SubAppBar` + 오른쪽 돋보기) + 스크롤 영역(내 정보 줄 → 카카오멤버십 띠 → 목록). 검사 플래그 `settingsLoading` 이면 스크롤 영역을 비운다(아래 2절 끝) |
| `SettingsTop.tsx` | `MyInfoRow({ me, content })`, `MembershipBand()` | 내 정보 줄(사진·연필 표·이름·전화번호·"관리"), 카카오멤버십 띠 |
| `SettingsList.tsx` | `SettingsList({ content })` | 목록 두 묶음(16줄 + 4줄), N 표, 작은 글자 |
| `SettingsParts.tsx` | `PencilBadge`, `NewBadge`, `BandChevron` | 작은 SVG 그림 |
| `settingsIcons.tsx` | `SettingsIcon({ name })`, `SettingsIconName` | 목록 아이콘 20개(SVG). 상단바 톱니 `SettingsIcon`(`@/components/icons/AppBarIcons`)과 이름만 같고 다른 것이다 |
| `content.ts` | `SETTINGS_KEY`, `SETTINGS_DEFAULT`, `normalizeSettings`, `SettingsContent`, `SettingsBadges` | 화면 내용(2절) |
| `settingsSheet.ts` | `openSettingsSheet(current)` | 편집 시트(3절) |

## 2. 화면 내용 키 (content 표)

| 키 | 값의 꼴 | 기본값 | 뜻 |
|---|---|---|---|
| `settings.page` | `SettingsContent` | `SETTINGS_DEFAULT` | 전화번호·이메일·판 번호·N 표 다섯 개 |

```ts
type SettingsContent = {
  phone: string      // 내 이름 아래 전화번호. 기본 '+82 10-0000-0000'(예시 값 — 기준의 실제 번호는 옮기지 않음)
  email: string      // 카카오계정 아래 작은 글자. 기본 'gildong.hong@example.com'
  version: string    // 앱 관리 아래 판 번호. 기본 '26.10.2'(앱이 보여 주는 값, 기준 그대로)
  badges: { backup: boolean; call: boolean; kanana: boolean; etc: boolean; notice: boolean }  // 빨간 N 표. 기본 모두 true(기준 두 장)
}
```

- 화면은 `normalizeSettings(useContent(SETTINGS_KEY, SETTINGS_DEFAULT))` 로 읽는다: 칸마다 형이 틀리면 그 칸만 기본값(null·객체가 아닌 값은 전부 기본값). 테스트 `settingsContent.test.ts`.
- 내 이름·사진은 여기 없다 — 데이터의 "나"(`useMe`, `@/data/hooks`). 메뉴 이름·멤버십 문구처럼 앱 자체의 글자는 화면 코드에 그대로 있다(바꾸지 않음).
- 검사 플래그 `settingsLoading`(boolean, 기본 false): true 면 머리줄만 그리고 본문(스크롤 영역 안)을 비운다 — 영상 3 f3101~f3106 의 들어오는 동안 본문이 빈 모습(명세 6절). 평소에는 주지 않는다(COMMON 4.4).
  `node tools/shot.mjs settings out.png --flags "settingsLoading=true"` 또는 브라우저 주소 `?flags=settingsLoading:true`.

## 3. 편집 모드

| 누르는 곳 | 열리는 것 |
|---|---|
| 내 사진·이름 | 공용 내 프로필 시트(`openMyProfileSheet(me)`, `@/components/edit/editMenuActions`) — 이름·사진은 다른 화면과 함께 바뀐다 |
| 전화번호 글자 · 카카오계정 아래 이메일 · 앱 관리 아래 판 번호 · N 표 | 설정 화면 시트(`openSettingsSheet`, `data-testid="settings-edit-sheet"`): 글자 세 칸 + N 표 다섯 개 켜고 끄기, "기본값으로"(`resetContentAction(SETTINGS_KEY)`) |

- N 표를 끄면 화면에서 사라지므로 다시 켜는 길은 이 시트뿐이다(전화번호·이메일·판 번호 글자를 누르면 열린다).
- 편집 모드가 꺼져 있으면 `Editable` 은 감싸는 요소를 만들지 않아 평소 그림은 그대로다. 줄·"관리"·띠·돋보기는 평소처럼 아무 일 없다.
- 확인한 흐름(2026-12-11, `tools/shot.mjs`): 편집 모드 켬 → `settings-my-phone` 누름 → `edit-text-phone` 에 번호 입력, `edit-toggle-badges.backup` 끔 → `settings-edit-sheet-save` → 번호가 바뀌고 백업 N 이 사라짐.
  `settings-my-name` → `edit-text-name` → `edit-sheet-me-save` → 이름이 바로 바뀜. 빈 계정(`--empty`)에서도 열림(이름 "나").

## 4. 검사용 표시 (`data-testid`)

`settings-page` `settings-appbar` `settings-back` `settings-search` `settings-scroll`(스크롤 요소, `data-scroll-root` 도 붙음) `settings-my-info` `settings-my-name` `settings-my-phone` `settings-manage`
`settings-membership` `settings-list` `settings-row-<key>` `settings-sub-<key>`(작은 글자) `settings-new-<key>`(N 표 — backup·call·kanana·etc·notice) — key 는 `account` `family` `privacy` `friends` `notification` `chat` `backup` `storage` `display` `theme` `emoticon` `call` `language` `kanana` `lab` `etc` `notice` `guide` `help` `app`.

## 5. 검사 명세 (`tools/specs/settings.json`)

| 이름 | 기준 | 보는 것 |
|---|---|---|
| `settings-top` | 스크린샷 3 #32 | 맨 위(이름·전화번호 칸과 이메일 칸은 가림 — 개인정보라 더미), tol 28 |
| `settings-bottom` | 스크린샷 3 #33 | 1231 내린 맨 아래, tol 28 |
| `settings-loading` | 영상 3 f3106 | 플래그 `settingsLoading=true`: 머리줄 + 흰 본문. 기준은 창이 아직 22 아래(올라오는 중)라 캡처 단계 eval 로 화면을 22 내리고, 위로 드러난 검은 띠(0..23, 시스템)를 가림, tol 28 |

`node tools/check.mjs settings` → 2026-12-11: 1.39% · 1.46% · 0.17%.
