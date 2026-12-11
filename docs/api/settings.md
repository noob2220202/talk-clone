# 설정(settings) 사용법

잰 값과 근거는 `docs/spec/settings.md`. 여기는 다른 담당·편집하는 사람이 쓰는 법이다.

## 1. 주소와 파일 (`app/src/screens/settings/`)

- 주소 `/settings` — `app/router.tsx` 가 `SettingsPage` 를 늦게 읽어 그린다(lazy). 더보기 탭 상단바 톱니가 이 주소로 간다.
- ← 는 공용 `useGoBack('/more')`: 앱 안에서 왔으면 한 칸 뒤로, 주소로 바로 열었으면 더보기 탭으로 바꿔 연다(docs/api/app.md).

| 파일 | 내보내는 것 | 하는 일 |
|---|---|---|
| `SettingsPage.tsx` | `SettingsPage()` | 화면 전체: 머리줄(공용 `SubAppBar` + 오른쪽 돋보기) + 스크롤 영역(내 정보 줄 → 카카오멤버십 띠 → 목록). 검사 플래그 `settingsLoading` 이면 스크롤 영역을 비운다(아래 2절 끝) |
| `SettingsTop.tsx` | `MyInfoRow({ me, account })`, `MembershipBand()` | 내 정보 줄(사진·연필 표·이름·전화번호·"관리"), 카카오멤버십 띠 |
| `SettingsList.tsx` | `SettingsList({ content, account })` | 목록 두 묶음(16줄 + 4줄), N 표, 작은 글자(이메일·판 번호·"시스템 기본 언어") |
| `SettingsParts.tsx` | `PencilBadge`, `NewBadge`, `BandChevron` | 작은 SVG 그림 |
| `settingsIcons.tsx` | `SettingsIcon({ name })`, `SettingsIconName` | 목록 아이콘 20개(SVG). 상단바 톱니 `SettingsIcon`(`@/components/icons/AppBarIcons`)과 이름만 같고 다른 것이다 |
| `content.ts` | `SETTINGS_KEY`, `SETTINGS_DEFAULT`, `normalizeSettings`, `SettingsContent`, `SettingsBadges` | 화면 내용(2절) |
| `account.ts` | `settingsAccountOf(me, stored)`, `legacyAccountToMove(me, stored)`, `SettingsAccount`, `LEGACY_ACCOUNT_DEFAULT` | 전화번호·이메일 글자(데이터의 나 → 없으면 옛 화면 내용 값, 2절), 설정 화면 시트 저장·되돌리기 앞에 나로 옮길 옛 값 |
| `settingsSheet.ts` | `openSettingsSheet(current)`, `openAccountSheet(current)` | 편집 시트 둘(3절) |

## 2. 화면 내용 키 (content 표)

| 키 | 값의 꼴 | 기본값 | 뜻 |
|---|---|---|---|
| `settings.page` | `SettingsContent` | `SETTINGS_DEFAULT` | 판 번호·N 표 다섯 개 |

```ts
type SettingsContent = {
  version: string    // 앱 관리 아래 판 번호. 기본 '26.10.2'(앱이 보여 주는 값, 기준 그대로)
  badges: { backup: boolean; call: boolean; kanana: boolean; etc: boolean; notice: boolean }  // 빨간 N 표. 기본 모두 true(기준 두 장)
}
```

- 화면은 `normalizeSettings(useContent(SETTINGS_KEY, SETTINGS_DEFAULT))` 로 읽는다: 칸마다 형이 틀리면 그 칸만 기본값(null·객체가 아닌 값은 전부 기본값). 테스트 `settingsContent.test.ts`.
- 전화번호·이메일은 화면 내용이 아니라 데이터의 "나"(`Me.phone` · `Me.email`, docs/api/data.md 1절)다(2026-12-11 옮김 — 화면 내용 기본값에 있던 예시 계정 값이 빈 계정에도 보였다).
  화면은 `settingsAccountOf(useMe(), 저장된 settings.page 값)` 로 읽는다:
  - 나에게 칸이 있으면(빈 글 `''` 포함) 그 값. 예시 계정 `'+82 10-0000-0000'` · `'gildong.hong@example.com'`, 빈 계정 `''` · `''`.
  - 나에게 칸이 없으면(이 칸이 생기기 전에 저장된 저장소) `settings.page` 에 남은 옛 `phone`·`email` 글을 쓴다 — 사용자가 고친 값을 버리지 않으려고. 옛 기본값(`LEGACY_ACCOUNT_DEFAULT` = 예시 계정 값)과 같으면 쓰지 않는다(빈 계정에 예시 번호가 보이지 않게).
  - 나를 읽는 중이면 빈 글. 빈 글이면 그 줄의 글자만 비고 높이·자리는 그대로다(전화번호 h 28, 이메일 h 32 — 편집 모드에서 누를 자리가 남는다).
  - 옛 `phone`·`email` 칸은 설정 화면 시트를 저장하거나 "기본값으로" 하면 `settings.page` 에서 빠진다(`normalizeSettings` 가 판 번호·N 표만 돌려줌 · 키를 지움).
    그 앞에 나에게 칸이 없는 옛 값을 나로 옮긴다(`legacyAccountToMove(me, stored)` → `updateMe`, 저장 때의 저장소 값을 읽음 — `settingsSheet.ts`). 계정 시트를 저장해도 두 값이 나로 간다.
    어느 길로도 옛 값은 버려지지 않는다. 옮기기에 실패하면 화면 내용을 다시 쓰거나 지우지 않는다.
- 내 이름·사진도 데이터의 "나"(`useMe`, `@/data/hooks`). 메뉴 이름·멤버십 문구처럼 앱 자체의 글자는 화면 코드에 그대로 있다(바꾸지 않음).
- 검사 플래그 `settingsLoading`(boolean, 기본 false): true 면 머리줄만 그리고 본문(스크롤 영역 안)을 비운다 — 영상 3 f3101~f3106 의 들어오는 동안 본문이 빈 모습(명세 6절). 평소에는 주지 않는다(COMMON 4.4).
  `node tools/shot.mjs settings out.png --flags "settingsLoading=true"` 또는 브라우저 주소 `?flags=settingsLoading:true`.

## 3. 편집 모드

| 누르는 곳 | 열리는 것 |
|---|---|
| 내 사진·이름 | 공용 내 프로필 시트(`openMyProfileSheet(me)`, `@/components/edit/editMenuActions`) — 이름·사진은 다른 화면과 함께 바뀐다 |
| 전화번호 글자 · 카카오계정 아래 이메일 | 내 계정 시트(`openAccountSheet`, `data-testid="settings-account-sheet"`): 글 두 칸(`edit-text-phone` · `edit-text-email`, 비우면 "없음" 자리 글). 저장 = `updateMe({ phone, email })` 한 번(앞뒤 빈칸은 뗀다, 비운 칸은 `''` 로 남는다) |
| 앱 관리 아래 판 번호 · N 표 | 설정 화면 시트(`openSettingsSheet`, `data-testid="settings-edit-sheet"`): 판 번호 글 + N 표 다섯 개 켜고 끄기, "기본값으로"(`resetContentAction(SETTINGS_KEY)` 앞에 옛 번호·이메일 옮기기, `settings-edit-sheet-action-0`) |

- 두 시트는 저장하는 곳이 달라(나 · 화면 내용) 따로 둔다 — 한 번 저장이 한 번의 쓰기라 반쯤 저장되는 일이 없다
  (옛 저장소에서 설정 화면 시트만 예외: 옛 값 옮기기(나) → 화면 내용 쓰기. 앞의 것만 되고 끊겨도 화면은 같은 글을 보인다 — 나의 값이 앞섬).
- N 표를 끄면 화면에서 사라지므로 다시 켜는 길은 이 시트뿐이다(판 번호 글자를 누르면 열린다).
- 편집 모드가 꺼져 있으면 `Editable` 은 감싸는 요소를 만들지 않아 평소 그림은 그대로다. 줄·"관리"·띠·돋보기는 평소처럼 아무 일 없다.
- 확인한 흐름(2026-12-11 후속, 임시 도구로 저장소 값까지 읽음):
  - 예시 계정: 편집 모드 켬 → `settings-my-phone` 누름 → 계정 시트에 `'+82 10-0000-0000'` · `'gildong.hong@example.com'` → 두 칸을 바꿔 `settings-account-sheet-save` → 나의 `phone`·`email` 과 화면 글자가 바뀌고 저장소가 사용자 데이터('user')가 됨.
    이어서 `settings-sub-app` → 설정 화면 시트(판 번호 '26.10.2') → `edit-toggle-badges.backup` 끔 → `settings-edit-sheet-save` → 백업 N 사라짐, `settings.page` = `{ version, badges }`.
  - 빈 계정(`--empty`): 전화번호·이메일 글자가 비고 높이 28 · 32 그대로, 계정 시트 두 칸이 빈 글 → 번호·이메일을 넣어 저장하면 그대로 보임. 페이지 오류 없음.
  - 옛 저장소(나에게 칸 없음 + `settings.page` 에 옛 번호·이메일): 옛 값이 보이고 시트에도 채워짐 → 번호를 비워 저장하면 나 = `{ phone: '', email: 옛 이메일 }` → 설정 화면 시트를 저장하면 옛 칸이 빠지고 화면은 그대로.
  - 옛 저장소에서 계정 시트를 거치지 않고 설정 화면 시트부터 저장: 나 = `{ phone: 옛 번호, email: 옛 이메일 }`, `settings.page` = `{ version, badges }`, 화면 글자 그대로.
    "기본값으로"(`settings-edit-sheet-action-0`)도 같음: 나로 옮긴 뒤 `settings.page` 지움 → 판 번호 '26.10.2' · 백업 N 다시 보임, 번호·이메일 글자 그대로.
  - `settings-my-name` → `edit-text-name` → `edit-sheet-me-save` → 이름이 바로 바뀜(공용 내 프로필 시트, 바뀌지 않음).

## 4. 검사용 표시 (`data-testid`)

`settings-page` `settings-appbar` `settings-back` `settings-search` `settings-scroll`(스크롤 요소, `data-scroll-root` 도 붙음) `settings-my-info` `settings-my-name` `settings-my-phone` `settings-manage`
`settings-account-sheet` · `settings-edit-sheet`(편집 시트, 저장 단추는 뒤에 `-save`)
`settings-membership` `settings-list` `settings-row-<key>` `settings-sub-<key>`(작은 글자) `settings-new-<key>`(N 표 — backup·call·kanana·etc·notice) — key 는 `account` `family` `privacy` `friends` `notification` `chat` `backup` `storage` `display` `theme` `emoticon` `call` `language` `kanana` `lab` `etc` `notice` `guide` `help` `app`.

## 5. 검사 명세 (`tools/specs/settings.json`)

| 이름 | 기준 | 보는 것 |
|---|---|---|
| `settings-top` | 스크린샷 3 #32 | 맨 위(이름·전화번호 칸과 이메일 칸은 가림 — 개인정보라 더미), tol 28 |
| `settings-bottom` | 스크린샷 3 #33 | 1231 내린 맨 아래, tol 28 |
| `settings-loading` | 영상 3 f3106 | 플래그 `settingsLoading=true`: 머리줄 + 흰 본문. 기준은 창이 아직 22 아래(올라오는 중)라 캡처 단계 eval 로 화면을 22 내리고, 위로 드러난 검은 띠(0..23, 시스템)를 가림, tol 28 |

`node tools/check.mjs settings` → 2026-12-11: 1.39% · 1.46% · 0.17%. 전화번호·이메일을 나로 옮긴 뒤(2026-12-11 후속)에도 같음(두 칸은 가림), `--empty` 도 페이지 오류 없음.
