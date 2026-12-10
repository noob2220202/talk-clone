import { describe, expect, it } from 'vitest'
import { EMOTICON_STYLES, FIXED_RESULTS, SEARCH_AD, fixedResultsFor, type FixedResults } from '@/screens/search/content'
import { DEFAULT_SHOP_PHOTO_H, sanitizeAd, sanitizeEmoticonStyles, sanitizeFixedResults } from '@/screens/search/contentGuards'
import { adFromView, cleanQueries, stylesFromView } from '@/screens/search/initialSheets'
import { emptyFixedResults, fromFixedView, replaceFixedEntry, splitTags, toFixedView } from '@/screens/search/resultSheets'
import { DEFAULT_FACE } from '@/screens/search/metrics'

/*
 * 검색 화면 내용(광고·이모티콘·고정 결과)의 모양 맞추기와 편집 시트의 값 바꾸기.
 * 시트 자체(열기·저장 단추)는 edit-core 의 시험이 본다.
 */

describe('기본값은 그대로 지나간다(평소 화면이 기준과 같게)', () => {
  it('광고·이모티콘·고정 결과', () => {
    expect(sanitizeAd(SEARCH_AD)).toEqual(SEARCH_AD)
    expect(sanitizeEmoticonStyles(EMOTICON_STYLES)).toEqual(EMOTICON_STYLES)
    expect(sanitizeFixedResults(FIXED_RESULTS)).toEqual(FIXED_RESULTS)
  })
})

describe('저장소에서 읽은 틀린 값', () => {
  it('광고: 그림이 없거나 객체가 아니면 카드 없음, 크기는 둘 다 있어야 쓴다', () => {
    expect(sanitizeAd(null)).toBeNull()
    expect(sanitizeAd({ label: '광고' })).toBeNull()
    expect(sanitizeAd([1])).toBeNull()
    expect(sanitizeAd({ src: 'img:a', width: 100 })).toEqual({ src: 'img:a', label: '' })
  })
  it('이모티콘: 객체가 아닌 칸은 빼고, 빠진 key 는 자리 번호로, 같은 key 는 새로 짓는다', () => {
    // 자리 번호는 객체가 아닌 칸을 뺀 뒤의 차례(3 을 빼면 '나' 칸이 2번째)
    const styles = sanitizeEmoticonStyles([{ label: '가', image: 'img:a' }, 3, { key: 'style-1', label: '나' }, { key: 'x', imageWidth: -1 }])
    expect(styles.map((s) => s.key)).toEqual(['style-1', 'style-2', 'x'])
    expect(styles[1]).toEqual({ key: 'style-2', label: '나', image: '' })
    expect(styles[2]).not.toHaveProperty('imageWidth')
  })
  it('고정 결과: 빈 검색어·같은 검색어(뒤의 것)는 빼고, 빠진 칸은 채운다', () => {
    const list = sanitizeFixedResults([{ query: '  ' }, { query: ' 가 ', shop: { items: [{ name: '상품' }] } }, { query: '가' }, 'x'])
    expect(list).toHaveLength(1)
    expect(list[0].query).toBe('가')
    expect(list[0].profiles).toEqual({ items: [], more: false })
    expect(list[0].shop.items[0]).toMatchObject({ id: 'shop-1', name: '상품', price: '', seller: '', photoHeight: DEFAULT_SHOP_PHOTO_H })
  })
  it('고정 결과: 그릴 수 없는 그림은 파랑 기본 그림, 채널 두 목록의 id 는 함께 겹치지 않게', () => {
    const [r] = sanitizeFixedResults([
      {
        query: '가',
        profiles: { items: [{ name: '사람', avatar: { kind: 'nope' }, tags: ['a', 1, ''] }] },
        channels: { business: [{ id: 'c' }], others: [{ id: 'c' }] },
      },
    ])
    expect(r.profiles.items[0]).toMatchObject({ avatar: DEFAULT_FACE, tags: ['a'] })
    const ids = [...r.channels.business, ...r.channels.others].map((c) => c.id)
    expect(new Set(ids).size).toBe(2)
  })
  it('fixedResultsFor: 앞뒤 빈칸을 무시하고 같은 검색어를 찾는다', () => {
    expect(fixedResultsFor(FIXED_RESULTS, ' 남 ')?.query).toBe('남')
    expect(fixedResultsFor(FIXED_RESULTS, '  ')).toBeUndefined()
    expect(fixedResultsFor([], '남')).toBeUndefined()
  })
})

describe('첫 화면 시트', () => {
  it('최근 검색어: 앞뒤 빈칸을 떼고 빈 칸은 뺀다(순서·같은 글자는 그대로)', () => {
    expect(cleanQueries([' 가 ', '', '나', '  ', '가', 3])).toEqual(['가', '나', '가'])
  })
  it('광고: 그림이 그대로면 잰 크기도 그대로, 바꾸면 크기를 버리고, 지우면 카드 없음', () => {
    const current = { src: '/a.png', label: '광고 A', width: 671, height: 186 }
    expect(adFromView({ src: '/a.png' }, current)).toEqual(current)
    expect(adFromView({ src: 'img:b' }, current)).toEqual({ src: 'img:b', label: '광고 A' })
    expect(adFromView({}, current)).toBeNull()
    // 카드가 없던 상태에서 그림을 넣으면 기본 광고의 이름을 빌린다
    expect(adFromView({ src: 'img:b' }, null)).toEqual({ src: 'img:b', label: SEARCH_AD?.label })
  })
  it('이모티콘: 그림을 바꾼 칸만 잘라 온 폭(imageWidth)을 버린다, 빈 그림은 빈 글자', () => {
    const current = [
      { key: 'a', label: '가', image: '/a.png', imageWidth: 90 },
      { key: 'b', label: '나', image: '/b.png', imageWidth: 90 },
    ]
    const saved = stylesFromView(
      [
        { key: 'a', label: '가', image: '/a.png', imageWidth: 90 },
        { key: 'b', label: '나나', image: 'img:x', imageWidth: 90 },
        { key: 'new', label: '새 칸' },
      ],
      current,
    )
    expect(saved).toEqual([
      { key: 'a', label: '가', image: '/a.png', imageWidth: 90 },
      { key: 'b', label: '나나', image: 'img:x' },
      { key: 'new', label: '새 칸', image: '' },
    ])
  })
})

describe('고정 결과 시트', () => {
  it('태그 글자 ↔ 태그들', () => {
    expect(splitTags(' 남, 여행 ,,，산책 ')).toEqual(['남', '여행', '산책'])
    expect(splitTags('')).toEqual([])
  })
  it('기본값을 시트 값으로 바꿨다가 그대로 저장하면 같은 값', () => {
    for (const entry of FIXED_RESULTS) expect(fromFixedView(toFixedView(entry))).toEqual(entry)
  })
  it('빈 글자 칸은 "없음"(그 줄을 그리지 않음)으로 저장된다', () => {
    const view = toFixedView(emptyFixedResults('가'))
    view.profiles.items.push({ id: 'p', name: '사람', statusMessage: '', tags: '가, 나', avatar: DEFAULT_FACE })
    const saved = fromFixedView(view)
    expect(saved?.profiles.items[0].statusMessage).toBeUndefined()
    expect(saved?.profiles.items[0].tags).toEqual(['가', '나'])
    expect(fromFixedView({ ...view, query: '  ' })).toBeUndefined()
  })
  it('목록에서 바꾸기·더하기·지우기, 다른 항목과 같은 검색어로 바꾸면 오류', () => {
    const a = emptyFixedResults('가')
    const b = emptyFixedResults('나')
    const list: FixedResults[] = [a, b]
    const a2 = { ...a, profiles: { items: [], more: true } }
    expect(replaceFixedEntry(list, '가', a2)).toEqual([a2, b])
    expect(replaceFixedEntry(list, '다', emptyFixedResults('다')).map((r) => r.query)).toEqual(['가', '나', '다'])
    expect(replaceFixedEntry(list, '가', undefined)).toEqual([b])
    expect(replaceFixedEntry(list, '가', { ...a, query: '라' }).map((r) => r.query)).toEqual(['라', '나'])
    expect(() => replaceFixedEntry(list, '가', { ...a, query: '나' })).toThrow()
  })
})
