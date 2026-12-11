/*
 * 설정 화면(/settings)에 "내용으로" 그리는 것의 기본값. 편집 모드에서 바꾼 값은 저장소 content 표의
 * SETTINGS_KEY 에 두고 화면은 useContent(키, 기본값)으로 읽는다(docs/api/settings.md "편집 모드").
 * 내 이름·사진·전화번호·이메일은 여기가 아니라 데이터 층의 나(useMe — Me.phone · Me.email)에서 읽는다(account.ts).
 * 메뉴 이름·멤버십 문구 같은 앱 자체의 글자는 화면 코드에 그대로 둔다.
 */

export type SettingsBadges = {
  /** 백업 줄의 빨간 N(#32 y 1158 줄) */
  backup: boolean
  /** 통화 줄의 N(#33 y 457 줄) */
  call: boolean
  /** 카나나 줄의 N(#33 y 706 줄) */
  kanana: boolean
  /** 기타 줄의 N(#33 y 918 줄) */
  etc: boolean
  /** 공지사항 줄의 N(#33 y 1084 줄) */
  notice: boolean
}

export type SettingsContent = {
  /** 앱 관리 줄 아래 작은 글자 = 앱 판 번호(#33 y 1402 줄). 앱이 보여 주는 글자라 기준 그대로 */
  version: string
  badges: SettingsBadges
}

/** 설정 화면 내용의 content 키. 옛 저장소의 값에는 phone · email 도 있을 수 있다(account.ts 가 읽는다) */
export const SETTINGS_KEY = 'settings.page'

export const SETTINGS_DEFAULT: SettingsContent = {
  version: '26.10.2',
  // 기준 두 장에서 N 이 붙어 있던 줄(위 주석의 줄)
  badges: { backup: true, call: true, kanana: true, etc: true, notice: true },
}

/*
 * 저장소에서 읽은 값 다듬기. 저장소(useContent)는 값이 객체인지만 보므로(docs/api/data.md E3),
 * 다른 판의 백업처럼 칸의 형이 틀린 값이 와도 화면이 깨지지 않게 그 칸만 기본값으로 바꾼다.
 * 저장소는 어느 키든 null 을 그대로 준다(E3 "null 은 늘 받는다"). 이 키에는 숨김이 없으므로 null 도 기본값으로 본다.
 * 모르는 칸(옛 phone · email)은 버린다 — 시트가 이 값을 저장하면 옛 칸이 화면 내용에서 빠진다(그 앞에 나에게 없는 옛 값은 나로 옮긴다 — settingsSheet.ts).
 */

function fieldOf(value: unknown, key: string): unknown {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>)[key] : undefined
}

function textOr(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback
}

function flagOr(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

const BADGE_KEYS = ['backup', 'call', 'kanana', 'etc', 'notice'] as const

/** 저장소 값 → 화면이 쓸 값. 칸마다 형이 맞지 않으면 그 칸만 기본값 */
export function normalizeSettings(value: unknown): SettingsContent {
  if (value === SETTINGS_DEFAULT) return SETTINGS_DEFAULT
  const badgesIn = fieldOf(value, 'badges')
  const badges = { ...SETTINGS_DEFAULT.badges }
  for (const key of BADGE_KEYS) badges[key] = flagOr(fieldOf(badgesIn, key), SETTINGS_DEFAULT.badges[key])
  return {
    version: textOr(fieldOf(value, 'version'), SETTINGS_DEFAULT.version),
    badges,
  }
}
