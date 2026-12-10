import { describe, expect, it } from 'vitest'
import { fromBirthdayCheckView, fromUpdateAdView, toUpdateAdView } from '@/screens/friends/contentSheets'
import {
  BANNER,
  BIRTHDAY_CHECK,
  LIST_SHORTCUTS,
  SHORTCUT_AVATAR_H,
  UPDATE_AD,
  isAssetSrc,
  sanitizeBirthdayCheck,
  sanitizeImage,
  sanitizeShortcuts,
  sanitizeUpdateAd,
} from '@/screens/friends/content'

/*
 * 친구 탭 화면 내용 다듬기(저장소는 배열·객체인지만 보므로 빠진 칸이 있어도 그릴 수 있게)와 업데이트 광고 칸·생일 확인 줄 시트 값.
 */

describe('화면 내용 다듬기', () => {
  it('기본값은 그대로 지나간다', () => {
    expect(sanitizeImage(BANNER, BANNER)).toEqual(BANNER)
    expect(sanitizeUpdateAd(UPDATE_AD)).toEqual(UPDATE_AD)
    expect(sanitizeBirthdayCheck(BIRTHDAY_CHECK)).toEqual(BIRTHDAY_CHECK)
    expect(sanitizeShortcuts(LIST_SHORTCUTS)).toEqual(LIST_SHORTCUTS)
  })

  it('빠진 칸은 빈 글자·0, 화면 읽기 이름은 기본값', () => {
    expect(sanitizeImage({}, BANNER)).toEqual({ src: '', label: BANNER.label })
    expect(sanitizeUpdateAd({ name: 3 })).toEqual({ name: '', src: '', position: 0 })
    expect(sanitizeUpdateAd(null)).toBeNull()
    expect(sanitizeBirthdayCheck({ text: '글' })).toEqual({ text: '글', label: BIRTHDAY_CHECK.label, avatarSrc: '' })
  })

  it('줄 목록: 객체가 아닌 항목은 빼고, key 가 없거나 겹치면 새로 짓는다', () => {
    const out = sanitizeShortcuts([{ key: 'a', title: '가', count: 3.6 }, 'x', { key: 'a', title: '나', count: -1 }, { title: '다' }])
    expect(out.map((s) => s.key)).toEqual(['a', 'shortcut-3', 'shortcut-4'])
    expect(out.map((s) => s.count)).toEqual([4, 0, 0])
    expect(out[0].avatarHeight).toBe(SHORTCUT_AVATAR_H)
  })

  it('자산 그림인지', () => {
    expect(isAssetSrc('/assets/friends/x.png')).toBe(true)
    expect(isAssetSrc('img:abc')).toBe(false)
    expect(isAssetSrc('')).toBe(false)
  })
})

describe('업데이트 광고 칸 시트 값', () => {
  it('보이기를 끄면 null, 켜면 칸을 채워 저장', () => {
    const view = toUpdateAdView(UPDATE_AD)
    expect(view.visible).toBe(true)
    expect(fromUpdateAdView({ ...view, visible: false })).toBeNull()
    expect(fromUpdateAdView({ ...view, name: ' 새 광고 ', src: undefined, position: 1 })).toEqual({ name: '새 광고', src: '', position: 1 })
  })

  it('숨긴 상태(null)에서 열면 기본 광고 값으로 채워 "보이기" 꺼짐', () => {
    const view = toUpdateAdView(null)
    expect(view.visible).toBe(false)
    expect(view.name).toBe(UPDATE_AD?.name)
  })
})

describe('생일 확인 줄 시트 값', () => {
  const view = { text: BIRTHDAY_CHECK.text, label: BIRTHDAY_CHECK.label, avatarSrc: undefined }

  it('글자를 그대로 두면 화면 읽기 이름도 그대로(그림만 지운 경우)', () => {
    expect(fromBirthdayCheckView(view, BIRTHDAY_CHECK.text)).toEqual({ ...BIRTHDAY_CHECK, avatarSrc: '' })
  })

  it('글자를 바꾸면 이름이 새 글자를 따르고, 비우면 이름은 그대로', () => {
    expect(fromBirthdayCheckView({ ...view, text: ' 새 글 ' }, BIRTHDAY_CHECK.text).label).toBe('새 글')
    expect(fromBirthdayCheckView({ ...view, text: '' }, BIRTHDAY_CHECK.text)).toEqual({ text: '', label: BIRTHDAY_CHECK.label, avatarSrc: '' })
  })
})
