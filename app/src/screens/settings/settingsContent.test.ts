// 설정 화면: 화면 내용(판 번호·N 표) 다듬기와 내 계정 글(전화번호·이메일 = 데이터의 나, 옛 저장소면 옛 화면 내용 값).
import { describe, expect, it } from 'vitest'
import { EMPTY_ME } from '@/data/account'
import { ME } from '@/data/seed/me'
import type { Me } from '@/data/types'
import { LEGACY_ACCOUNT_DEFAULT, legacyAccountToMove, settingsAccountOf } from '@/screens/settings/account'
import { normalizeSettings, SETTINGS_DEFAULT } from '@/screens/settings/content'

describe('설정 화면 내용 다듬기', () => {
  it('저장한 값이 없으면(기본값·null·객체가 아님) 기본값', () => {
    expect(normalizeSettings(SETTINGS_DEFAULT)).toBe(SETTINGS_DEFAULT)
    expect(normalizeSettings(null)).toEqual(SETTINGS_DEFAULT)
    expect(normalizeSettings('x')).toEqual(SETTINGS_DEFAULT)
  })

  it('형이 맞는 칸은 그대로, 틀린 칸만 기본값', () => {
    const value = normalizeSettings({ version: '1.0', badges: { backup: false, call: 'no' } })
    expect(value).toEqual({ version: '1.0', badges: { ...SETTINGS_DEFAULT.badges, backup: false } })
    expect(normalizeSettings({ version: 3 }).version).toBe(SETTINGS_DEFAULT.version)
  })

  it('N 표 칸이 객체가 아니면 다섯 칸 모두 기본값(켜짐)', () => {
    expect(normalizeSettings({ badges: null }).badges).toEqual(SETTINGS_DEFAULT.badges)
    expect(normalizeSettings({ badges: [false] }).badges).toEqual(SETTINGS_DEFAULT.badges)
  })

  it('옛 저장소의 전화번호·이메일 칸은 버린다(시트가 저장하면 화면 내용에서 빠진다)', () => {
    const value = normalizeSettings({ phone: '+82 10-1234-0000', email: 'a@example.com', version: '1.0' })
    expect(value).toEqual({ version: '1.0', badges: SETTINGS_DEFAULT.badges })
    expect(value).not.toHaveProperty('phone')
  })
})

describe('설정 화면의 내 계정 글', () => {
  it('예시 계정은 가짜 번호·example.com 이메일, 빈 계정은 빈 글(예시 계정의 값이 보이지 않는다)', () => {
    expect(settingsAccountOf(ME, SETTINGS_DEFAULT)).toEqual({ phone: '+82 10-0000-0000', email: 'gildong.hong@example.com' })
    expect(ME.email?.endsWith('@example.com')).toBe(true)
    expect(settingsAccountOf(EMPTY_ME, SETTINGS_DEFAULT)).toEqual({ phone: '', email: '' })
  })

  it('나를 읽는 중이면 빈 글', () => {
    expect(settingsAccountOf(undefined, { phone: '+82 10-1234-0000' })).toEqual({ phone: '', email: '' })
  })

  it('옛 저장소: 나에게 칸이 없으면 화면 내용에 남은 옛 값을 쓴다(고친 값을 버리지 않음)', () => {
    const oldMe: Me = { id: 'me', name: '나', talkId: '', avatar: { kind: 'default', tone: 'mint' } }
    const stored = { phone: '+82 10-1234-0000', email: 'me@example.com', version: '26.10.2' }
    expect(settingsAccountOf(oldMe, stored)).toEqual({ phone: '+82 10-1234-0000', email: 'me@example.com' })
    // 형이 틀린 옛 값은 없는 것으로
    expect(settingsAccountOf(oldMe, { phone: 3, email: null })).toEqual({ phone: '', email: '' })
  })

  it('옛 저장소: 옛 기본값(예시 계정의 값)과 같은 옛 값은 쓰지 않는다', () => {
    const oldEmptyMe: Me = { id: 'me', name: '나', talkId: '', avatar: { kind: 'default', tone: 'mint' } }
    expect(settingsAccountOf(oldEmptyMe, { ...LEGACY_ACCOUNT_DEFAULT, version: '26.10.2' })).toEqual({ phone: '', email: '' })
  })

  it('나에게 칸이 있으면(빈 글 포함) 나의 값이 옛 값보다 앞선다', () => {
    const stored = { phone: '+82 10-1234-0000', email: 'me@example.com' }
    expect(settingsAccountOf({ ...EMPTY_ME, phone: '010-0000-0001' }, stored)).toEqual({ phone: '010-0000-0001', email: '' })
  })
})

describe('설정 화면 시트를 저장·되돌리기 전에 나로 옮길 옛 값', () => {
  const oldMe: Me = { id: 'me', name: '나', talkId: '', avatar: { kind: 'default', tone: 'mint' } }
  const stored = { phone: '+82 10-1234-0000', email: 'me@example.com', version: '26.10.2' }

  it('나에게 칸이 없는 옛 값만 옮긴다(화면에 보이던 글 그대로)', () => {
    expect(legacyAccountToMove(oldMe, stored)).toEqual({ phone: '+82 10-1234-0000', email: 'me@example.com' })
    expect(legacyAccountToMove({ ...oldMe, phone: '' }, stored)).toEqual({ email: 'me@example.com' })
    // 옮긴 값 = 화면이 그리던 값
    const moved = { ...oldMe, ...legacyAccountToMove(oldMe, stored) }
    expect(settingsAccountOf(moved, {})).toEqual(settingsAccountOf(oldMe, stored))
  })

  it('옮길 것이 없으면 빈 값: 나에게 칸이 있음 · 옛 기본값 · 형이 틀린 값 · 옛 칸 없음 · 나를 못 읽음', () => {
    expect(legacyAccountToMove(ME, stored)).toEqual({})
    expect(legacyAccountToMove(EMPTY_ME, stored)).toEqual({})
    expect(legacyAccountToMove(oldMe, { ...LEGACY_ACCOUNT_DEFAULT })).toEqual({})
    expect(legacyAccountToMove(oldMe, { phone: 3, email: null })).toEqual({})
    expect(legacyAccountToMove(oldMe, SETTINGS_DEFAULT)).toEqual({})
    expect(legacyAccountToMove(undefined, stored)).toEqual({})
  })
})
