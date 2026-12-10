import { openEditSheet } from '@/components/edit/editSheets'
import type { Field } from '@/components/edit/editTypes'
import { resetContentAction } from '@/components/edit/resetContentAction'
import { setContent, setRecentSearches } from '@/data/edit'
import { newId } from '@/data/newId'
import { EMOTICON_STYLES_KEY, SEARCH_AD, SEARCH_AD_KEY, SEARCH_BOTTOM_AD_KEY, type EmoticonStyle, type SearchAd } from '@/screens/search/content'
import { sanitizeEmoticonStyles } from '@/screens/search/contentGuards'
import { readEmoticonStyles, readSearchAd, readSearchBottomAd } from '@/screens/search/useSearchContent'

/*
 * 검색 첫 화면(검색어가 없을 때)의 편집 시트(docs/api/search.md "편집 모드").
 *   openRecentSearchSheet(queries)  최근 검색 카드(칩·전체삭제·자동저장 끄기 어디든)를 누르면, 또는 "+"(최근 검색어 추가)
 *                                   → 검색어 목록(더하기·빼기·순서). 저장 = setRecentSearches(@/data/edit)
 *   openAdSheet(slot)               광고 카드(slot 'top' = 위 광고, 'bottom' = 맨 아래 젝시믹스 자리)를 누르면
 *                                   → 그림 바꾸기·빼기(빼면 카드 없음), "기본값으로"
 *   openEmoticonSheet()             추천 이모티콘 스타일 카드를 누르면 → 칸 목록(이름·그림, 더하기·빼기·순서), "기본값으로"
 * 광고·이모티콘은 화면 내용이라 기본값은 content.ts 이고 바꾼 값만 저장소 content 표에 둔다(setContent / resetContent).
 *
 * 최근 검색어 시트에 "광고 카드 고치기"·"추천 이모티콘 스타일 고치기"를 둔 까닭: 광고를 빼거나 이모티콘 칸을 모두 빼면
 * 누를 카드가 남지 않는다. 그때도 "+" → 최근 검색어 시트 → 그 단추로 다시 넣거나 기본값으로 되돌릴 수 있게(소식 배너 시트와 같은 꾀).
 */

/** 시트 값의 검색어들 → 저장할 목록: 앞뒤 빈칸을 떼고 빈 것은 뺀다(보이는 순서 그대로, 같은 글자도 그대로 둔다) */
export function cleanQueries(queries: readonly unknown[]): string[] {
  return queries.flatMap((q) => (typeof q === 'string' && q.trim() ? [q.trim()] : []))
}

/** 최근 검색 카드·"+" 를 누르면. queries = 지금 보이는 검색어(왼쪽 첫 칩부터) */
export function openRecentSearchSheet(queries: readonly string[]): void {
  openEditSheet<{ queries: string[] }>({
    title: '최근 검색어',
    value: { queries: [...queries] },
    fields: [
      {
        kind: 'list',
        key: 'queries',
        label: '검색어(1번이 맨 왼쪽 칩)',
        item: [{ kind: 'text', key: '', label: '검색어' }],
        newItem: () => '',
        help: '빈 칸은 저장하지 않습니다. 모두 빼면 최근 검색 카드가 없어집니다.',
      },
    ],
    onSave: (v) => setRecentSearches(cleanQueries(v.queries)),
    actions: [
      { label: '광고 카드 고치기', onPress: () => openAdSheet('top') },
      { label: '아래 광고 카드 고치기', onPress: () => openAdSheet('bottom') },
      { label: '추천 이모티콘 스타일 고치기', onPress: () => openEmoticonSheet() },
    ],
    testId: 'edit-sheet-search-recent',
  })
}

/** 광고 시트 값. 그림을 "지우기" 하면 undefined(→ 저장은 null: 카드 없음) */
type AdView = { src?: string }

/**
 * 시트 값 → 저장할 광고. 그림이 그대로면 깔 크기(width·height)도 그대로 둔다(기준 그림은 잰 자리에 제 크기로).
 * 바꾼 그림은 크기를 적지 않는다 → 카드를 꽉 채워 자른다(InitialView AdCard).
 */
export function adFromView(view: AdView, current: SearchAd | null): SearchAd | null {
  if (!view.src) return null
  const label = current?.label || SEARCH_AD?.label || '광고'
  if (current && view.src === current.src) return { ...current, label }
  return { src: view.src, label }
}

/** 광고 카드 자리별 키·시트 글자. 카드 높이는 InitialView 의 AD_CARD_H 와 같다 */
const AD_SLOTS = {
  top: { key: SEARCH_AD_KEY, read: readSearchAd, title: '검색 광고 카드', size: '672 × 185', testId: 'edit-sheet-search-ad' },
  bottom: { key: SEARCH_BOTTOM_AD_KEY, read: readSearchBottomAd, title: '검색 아래 광고 카드', size: '672 × 422', testId: 'edit-sheet-search-bottom-ad' },
} as const

/** 광고 카드를 누르면(또는 최근 검색어 시트의 "광고 카드 고치기") */
export function openAdSheet(slot: keyof typeof AD_SLOTS = 'top'): void {
  const { key, read, title, size, testId } = AD_SLOTS[slot]
  const current = read()
  openEditSheet<AdView>({
    title,
    value: { src: current?.src },
    fields: [
      {
        kind: 'image',
        key: 'src',
        label: '광고 그림',
        shape: 'rect',
        help: `${size} 카드에 꽉 채워 보입니다(비율이 다르면 잘림). 지우면 광고 카드가 없어집니다.`,
      },
    ],
    // 광고 이름(label)은 화면에 보이지 않는 읽기용 글자라 필드로 두지 않고 그대로 넘긴다(소식 배너와 같다)
    onSave: (v) => setContent(key, adFromView(v, current)),
    actions: [resetContentAction(key)],
    testId,
  })
}

/** 이모티콘 칸 하나(시트 안). 그림 칸은 "지우기" 하면 undefined */
type StyleView = { key: string; label: string; image?: string; imageWidth?: number }

const STYLE_FIELDS: Field[] = [
  { kind: 'text', key: 'label', label: '이름', help: '칸 폭(184)을 넘으면 다음 줄로 넘어갑니다.' },
  { kind: 'image', key: 'image', label: '그림', shape: 'rounded', help: '168 × 167 칸에 꽉 채워 보입니다(비율이 다르면 잘림).' },
]

/**
 * 시트 값 → 저장할 칸들. 그림을 바꾼 칸은 imageWidth(기준에서 일부만 잘라 온 그림의 폭)를 버린다 — 새 그림은 칸 폭 전체.
 * 빈 그림은 빈 글자로 저장한다(그 칸은 회색 자리만).
 */
export function stylesFromView(views: readonly StyleView[], current: readonly EmoticonStyle[]): EmoticonStyle[] {
  const before = new Map(current.map((s) => [s.key, s]))
  return sanitizeEmoticonStyles(
    views.map((v) => {
      const image = v.image ?? ''
      const keepWidth = before.get(v.key)?.image === image
      return { key: v.key, label: v.label, image, ...(keepWidth && v.imageWidth ? { imageWidth: v.imageWidth } : {}) }
    }),
  )
}

/** 추천 이모티콘 스타일 카드를 누르면(또는 최근 검색어 시트의 "추천 이모티콘 스타일 고치기") */
export function openEmoticonSheet(): void {
  const current = readEmoticonStyles()
  openEditSheet<{ styles: StyleView[] }>({
    title: '추천 이모티콘 스타일',
    value: { styles: current.map((s) => ({ ...s, image: s.image || undefined })) },
    fields: [
      {
        kind: 'list',
        key: 'styles',
        label: '칸(1번이 맨 왼쪽)',
        item: STYLE_FIELDS,
        newItem: (): StyleView => ({ key: newId('style'), label: '' }),
        help: '카드에는 3개 반이 보이고 그 뒤 칸은 카드 밖이라 보이지 않습니다(가로로 밀리는지는 기준에 없음). 모두 빼면 카드가 없어집니다.',
      },
    ],
    onSave: (v) => setContent(EMOTICON_STYLES_KEY, stylesFromView(v.styles, current)),
    actions: [resetContentAction(EMOTICON_STYLES_KEY)],
    testId: 'edit-sheet-search-emoticons',
  })
}
