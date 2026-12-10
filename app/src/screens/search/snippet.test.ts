import { describe, expect, it } from 'vitest'
import { LEAD_ELLIPSIS, messageSnippet } from '@/screens/search/snippet'

/** 강조된 부분 */
function highlighted(text: string, query: string): string {
  const { text: shown, match } = messageSnippet(text, query)
  return match ? shown.slice(match.start, match.end) : ''
}

describe('messageSnippet', () => {
  it('검색어가 앞쪽(11자 이내)에 있으면 자르지 않는다(기준 0번 줄: 넷째 글자)', () => {
    const r = messageSnippet('오늘 남산 산책 사진 정리해서 보내 줄게요', '남')
    expect(r.text).toBe('오늘 남산 산책 사진 정리해서 보내 줄게요')
    expect(r.match).toEqual({ start: 3, end: 4 })
  })

  it('검색어 앞이 정확히 11자면 자르지 않는다', () => {
    const r = messageSnippet('이번 주말에 친구랑 남쪽 바다에 가요', '남')
    expect(r.text.startsWith(LEAD_ELLIPSIS)).toBe(false)
    expect(r.match).toEqual({ start: 11, end: 12 })
  })

  it('뒤에 있으면 앞을 11자 안의 가장 앞 낱말 첫 글자에서 자르고 "…"를 붙인다(기준 1번 줄: 앞 낱말 둘)', () => {
    const r = messageSnippet('(광고)바삭한 버거와 크리스퍼™ 이들의 만남을 아직 못 보셨나요?', '남')
    expect(r.text.startsWith(`${LEAD_ELLIPSIS}크리스퍼™ 이들의 만남을`)).toBe(true)
    expect(highlighted('(광고)바삭한 버거와 크리스퍼™ 이들의 만남을 아직 못 보셨나요?', '남')).toBe('남')
  })

  it('앞 낱말 둘이 11자를 넘으면 낱말 하나만 남긴다', () => {
    const r = messageSnippet('지난 주말에 동네친구들과의 남산 산책 사진', '남')
    expect(r.text).toBe(`${LEAD_ELLIPSIS}동네친구들과의 남산 산책 사진`)
    expect(r.match).toEqual({ start: 9, end: 10 })
  })

  it('검색 더미의 메시지 2번: 앞 낱말 둘을 남긴다', () => {
    const r = messageSnippet('다가오는 연말 휴가때는 남쪽 바닷가에서 며칠 쉬다 오는 거 어때요?', '남')
    expect(r.text.startsWith(`${LEAD_ELLIPSIS}연말 휴가때는 남쪽`)).toBe(true)
    expect(r.match).toEqual({ start: 9, end: 10 })
  })

  it('11자 안에 낱말 첫 글자가 없으면 낱말 중간에서 자른다', () => {
    const r = messageSnippet('가나다라마바사아자차카타파하남', '남')
    expect(r.text).toBe(`${LEAD_ELLIPSIS}라마바사아자차카타파하남`)
    expect(highlighted('가나다라마바사아자차카타파하남', '남')).toBe('남')
  })

  it('줄바꿈은 빈칸으로 바꿔 한 줄로 만든다', () => {
    expect(messageSnippet('첫 줄\n  둘째 줄 남', '남').text).toBe('첫 줄 둘째 줄 남')
  })

  it('이모지(두 칸 글자)의 가운데에서 자르지 않는다', () => {
    // 🌷 는 UTF-16 두 칸(0·1). 검색어 위치 12 − 11 = 1 이 이모지 가운데라 한 칸 뒤에서 자른다
    const r = messageSnippet('🌷가나다라마바사아자차남', '남')
    expect(r.text).toBe(`${LEAD_ELLIPSIS}가나다라마바사아자차남`)
    expect(highlighted('🌷가나다라마바사아자차남', '남')).toBe('남')
  })

  it('맞는 곳이 없으면 글 그대로, 강조 없음', () => {
    expect(messageSnippet('검색어가 없는 글', '남')).toEqual({ text: '검색어가 없는 글', match: null })
  })

  it('초성 검색도 강조 범위를 돌려준다', () => {
    expect(highlighted('오늘 남산 산책', 'ㄴㅅ')).toBe('남산')
  })
})
