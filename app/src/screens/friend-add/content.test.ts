import { describe, expect, it } from 'vitest'
import { countryOf, DEFAULT_COUNTRY, QR_CARD, qrCardOf } from '@/screens/friend-add/content'

describe('friend-add 화면 내용 확인(qrCardOf · countryOf)', () => {
  it('바꾼 값이 없으면(기본값 객체) 같은 객체를 돌려준다', () => {
    expect(qrCardOf(QR_CARD)).toBe(QR_CARD)
    expect(countryOf(DEFAULT_COUNTRY)).toBe(DEFAULT_COUNTRY)
  })

  it('QR 카드: 그림 null(그리지 않음)은 그대로, 꼴이 틀린 칸은 기본값', () => {
    expect(qrCardOf({ character: null, linkBase: 'https://example.org/u/' })).toEqual({ character: null, linkBase: 'https://example.org/u/' })
    expect(qrCardOf({ character: 'img:abc' })).toEqual({ character: 'img:abc', linkBase: QR_CARD.linkBase })
    expect(qrCardOf({ character: 3, linkBase: 5 })).toEqual(QR_CARD)
    expect(qrCardOf({})).toEqual(QR_CARD)
  })

  it('국가: 빠지거나 글자가 아닌 칸은 기본값', () => {
    expect(countryOf({ name: '테스트나라', dialCode: '+99' })).toEqual({ name: '테스트나라', dialCode: '+99' })
    expect(countryOf({ name: '테스트나라' })).toEqual({ name: '테스트나라', dialCode: DEFAULT_COUNTRY.dialCode })
    expect(countryOf({ name: 1, dialCode: null })).toEqual(DEFAULT_COUNTRY)
  })

  it('값 전체가 null·객체가 아님이면 기본값(저장소는 어느 키든 null 을 그대로 준다 — 전에는 화면이 오류로 죽었다)', () => {
    expect(qrCardOf(null)).toEqual(QR_CARD)
    expect(countryOf(null)).toEqual(DEFAULT_COUNTRY)
    expect(countryOf('대한민국')).toEqual(DEFAULT_COUNTRY)
  })
})
