import type { Me } from '@/data/types'

/*
 * 설정 화면의 내 계정 글(내 이름 아래 전화번호 · 카카오계정 아래 이메일, 스크린샷 3 #32).
 * 사람이 만든 내용이라 데이터의 나(Me.phone · Me.email)에 둔다. 빈 계정은 빈 글, 예시 계정은 가짜 값(seed/me.ts).
 *
 * 옛 저장소: 이 두 글은 전에 화면 내용(content 키 'settings.page' 의 phone · email)에 있었다. 그때 편집 시트로 고친 값을 버리지 않으려고
 *   나에게 그 칸이 아직 없으면(undefined — 칸이 생기기 전에 저장된 나) 옛 화면 내용 값을 쓴다. 나에게 칸이 있으면(빈 글 포함) 나의 값이 앞선다
 *   → 계정 시트로 한 번 저장하면 그 뒤로는 나의 값이다. 설정 화면 시트를 저장하거나 "기본값으로" 하면 화면 내용에서 옛 칸이 빠지므로(content.ts),
 *   그 전에 나에게 없는 옛 값을 나로 옮긴다(legacyAccountToMove — settingsSheet.ts). 어느 길로도 옛 값이 버려지지 않는다.
 *   옛 기본값(예시 계정의 값)과 같은 옛 값은 사람이 적은 것이 아니므로 쓰지 않는다: 빈 계정에서 N 표만 고치고 저장했던 저장소에도
 *   옛 기본값이 함께 저장되어 있어, 그것을 쓰면 빈 계정에 예시 계정의 번호가 다시 보인다.
 */

export type SettingsAccount = {
  /** 내 정보 줄 이름 아래 전화번호(#32 x 164, 줄 가운데 y 250) */
  phone: string
  /** 카카오계정 줄 아래 작은 글자(#32 y 485 줄) */
  email: string
}

/** 화면 내용에 두던 때의 기본값(그때 SETTINGS_DEFAULT 의 phone · email) — 이 값과 같은 옛 값은 쓰지 않는다 */
export const LEGACY_ACCOUNT_DEFAULT: SettingsAccount = {
  phone: '+82 10-0000-0000',
  email: 'gildong.hong@example.com',
}

/** 옛 화면 내용 값에서 한 칸: 글이고 옛 기본값이 아닐 때만 */
function legacyText(stored: unknown, key: keyof SettingsAccount): string | undefined {
  if (typeof stored !== 'object' || stored === null) return undefined
  const value = (stored as Record<string, unknown>)[key]
  return typeof value === 'string' && value !== LEGACY_ACCOUNT_DEFAULT[key] ? value : undefined
}

/**
 * 설정 화면에 그릴 내 계정 글. me = 데이터의 나(읽는 중이면 undefined → 빈 글), stored = content 'settings.page' 에 저장된 값(옛 값이 있을 수 있음).
 */
export function settingsAccountOf(me: Me | undefined, stored: unknown): SettingsAccount {
  if (!me) return { phone: '', email: '' }
  return {
    phone: me.phone ?? legacyText(stored, 'phone') ?? '',
    email: me.email ?? legacyText(stored, 'email') ?? '',
  }
}

/**
 * 나로 옮길 옛 값: 옛 화면 내용에만 있고 나에게는 칸이 없는 글(옛 기본값은 빼고). 설정 화면 시트를 저장하거나 "기본값으로" 하기 전에
 * 이 값을 나에 쓴다(settingsSheet.ts) — 그 뒤 화면 내용에서 옛 칸이 빠져도 화면에 보이던 글이 그대로 남게. 나가 없으면 옮길 곳이 없어 빈 값.
 */
export function legacyAccountToMove(me: Me | undefined, stored: unknown): Partial<SettingsAccount> {
  const move: Partial<SettingsAccount> = {}
  if (!me) return move
  for (const key of ['phone', 'email'] as const) {
    const legacy = me[key] === undefined ? legacyText(stored, key) : undefined
    if (legacy !== undefined) move[key] = legacy
  }
  return move
}
