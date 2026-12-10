// 설정 화면 내용(전화번호·이메일·판 번호·N 표): 저장소에서 읽은 값 다듬기.
import { describe, expect, it } from 'vitest'
import { normalizeSettings, SETTINGS_DEFAULT } from '@/screens/settings/content'

describe('설정 화면 내용 다듬기', () => {
  it('저장한 값이 없으면(기본값·null·객체가 아님) 기본값', () => {
    expect(normalizeSettings(SETTINGS_DEFAULT)).toBe(SETTINGS_DEFAULT)
    expect(normalizeSettings(null)).toEqual(SETTINGS_DEFAULT)
    expect(normalizeSettings('x')).toEqual(SETTINGS_DEFAULT)
  })

  it('기본 전화번호·이메일은 예시용 값이다(기준의 실제 값을 옮기지 않음)', () => {
    expect(SETTINGS_DEFAULT.phone).toBe('+82 10-0000-0000')
    expect(SETTINGS_DEFAULT.email.endsWith('@example.com')).toBe(true)
  })

  it('형이 맞는 칸은 그대로, 틀린 칸만 기본값', () => {
    const value = normalizeSettings({ phone: '+82 10-1234-0000', email: 3, version: '1.0', badges: { backup: false, call: 'no' } })
    expect(value).toEqual({
      phone: '+82 10-1234-0000',
      email: SETTINGS_DEFAULT.email,
      version: '1.0',
      badges: { ...SETTINGS_DEFAULT.badges, backup: false },
    })
  })

  it('N 표 칸이 객체가 아니면 다섯 칸 모두 기본값(켜짐)', () => {
    expect(normalizeSettings({ badges: null }).badges).toEqual(SETTINGS_DEFAULT.badges)
    expect(normalizeSettings({ badges: [false] }).badges).toEqual(SETTINGS_DEFAULT.badges)
  })
})
