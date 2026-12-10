import { useMemo } from 'react'
import { readContent, useContent } from '@/data/content'
import {
  EMOTICON_STYLES,
  EMOTICON_STYLES_KEY,
  FIXED_RESULTS,
  FIXED_RESULTS_KEY,
  SEARCH_AD,
  SEARCH_AD_KEY,
  SEARCH_BOTTOM_AD,
  SEARCH_BOTTOM_AD_KEY,
  type EmoticonStyle,
  type FixedResults,
  type SearchAd,
} from '@/screens/search/content'
import { sanitizeAd, sanitizeEmoticonStyles, sanitizeFixedResults } from '@/screens/search/contentGuards'

/*
 * 검색 화면 내용 읽기. 편집에서 바꾼 값이 있으면 그 값, 없으면 content.ts 의 기본값(그래서 평소 화면은 기준 그대로).
 * 훅(use…)은 화면이, read…() 는 편집 시트가 연 순간의 값을 읽을 때 쓴다. 둘 다 contentGuards 로 그릴 수 있는 꼴로 맞춘다.
 * 저장소 값이 바뀌지 않으면 같은 객체를 돌려준다(useMemo) — 결과 카드가 공연히 다시 그려지지 않게.
 */

export function useSearchAd(): SearchAd | null {
  const raw = useContent<SearchAd | null>(SEARCH_AD_KEY, SEARCH_AD)
  return useMemo(() => sanitizeAd(raw), [raw])
}

export function useSearchBottomAd(): SearchAd | null {
  const raw = useContent<SearchAd | null>(SEARCH_BOTTOM_AD_KEY, SEARCH_BOTTOM_AD)
  return useMemo(() => sanitizeAd(raw), [raw])
}

export function useEmoticonStyles(): EmoticonStyle[] {
  const raw = useContent<readonly unknown[]>(EMOTICON_STYLES_KEY, EMOTICON_STYLES)
  return useMemo(() => sanitizeEmoticonStyles(raw), [raw])
}

export function useFixedResults(): FixedResults[] {
  const raw = useContent<readonly unknown[]>(FIXED_RESULTS_KEY, FIXED_RESULTS)
  return useMemo(() => sanitizeFixedResults(raw), [raw])
}

export const readSearchAd = (): SearchAd | null => sanitizeAd(readContent<SearchAd | null>(SEARCH_AD_KEY, SEARCH_AD))
export const readSearchBottomAd = (): SearchAd | null => sanitizeAd(readContent<SearchAd | null>(SEARCH_BOTTOM_AD_KEY, SEARCH_BOTTOM_AD))
export const readEmoticonStyles = (): EmoticonStyle[] => sanitizeEmoticonStyles(readContent<readonly unknown[]>(EMOTICON_STYLES_KEY, EMOTICON_STYLES))
export const readFixedResults = (): FixedResults[] => sanitizeFixedResults(readContent<readonly unknown[]>(FIXED_RESULTS_KEY, FIXED_RESULTS))
