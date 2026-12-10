import { useMemo } from 'react'
import { getFlag } from '@/app/flags'
import { readContent, useContent } from '@/data/content'
import { useStartedFromSample } from '@/data/hooks'
import { now } from '@/lib/clock'
import {
  isAdSetKey,
  NOW_AD_SETS,
  NOW_ADS_KEY,
  NOW_BANNER_KEY,
  NOW_ROWS_KEY,
  sanitizeAds,
  sanitizeBanner,
  sanitizeRows,
  type NowAd,
  type NowAdSet,
  type NowBanner,
  type OpenChatRow,
} from '@/screens/now/content'
import { buildSampleRows } from '@/screens/now/sample'

/*
 * 지금 탭 내용을 읽는 훅들. 화면 내용(배너·광고)은 바꾼 값이 없으면 기본 광고 묶음,
 * 오픈채팅 줄(사람이 만든 내용)은 바꾼 값이 없으면 "예시 데이터에서 시작한 계정이면 예시 줄, 빈 계정이면 없음"(ARCHITECTURE 10.1).
 */

/** 검사 플래그 nowAds 가 고른 광고 묶음(기본 'shot' = #22). 바꾼 값이 있으면 그것이 이긴다 */
export function adSetDefaults(): NowAdSet {
  const key = getFlag<string>('nowAds', 'shot')
  return NOW_AD_SETS[isAdSetKey(key) ? key : 'shot']
}

export function useNowBanner(): NowBanner {
  const base = adSetDefaults().banner
  const stored = useContent<unknown>(NOW_BANNER_KEY, base)
  return useMemo(() => (stored === base ? base : sanitizeBanner(stored, base)), [stored, base])
}

export function useNowAds(): NowAd[] {
  const base = adSetDefaults().ads
  const stored = useContent<unknown>(NOW_ADS_KEY, base)
  return useMemo(() => (stored === base ? base : sanitizeAds(stored, base)), [stored, base])
}

/** 훅 밖(편집 시트)에서 지금 배너·광고 */
export function readNowBanner(): NowBanner {
  const base = adSetDefaults().banner
  return sanitizeBanner(readContent<unknown>(NOW_BANNER_KEY, base), base)
}

export function readNowAds(): NowAd[] {
  const base = adSetDefaults().ads
  return sanitizeAds(readContent<unknown>(NOW_ADS_KEY, base), base)
}

/**
 * 예시 데이터에서 시작한 계정인가. 읽는 중이면 undefined. 데이터 층의 useStartedFromSample 그대로
 * (2026-12-11 통합에서 db.meta 직접 읽기를 데이터 층 훅으로 옮김 — docs/requests/video3-now.md 1).
 */
export const useSampleAccount: () => boolean | undefined = useStartedFromSample

/**
 * 예시 줄은 처음 쓸 때의 앱 시계 기준으로 한 번 만든다(그 뒤 시계를 돌리면 표기가 따라 바뀐다 — "어제" → "12월 7일").
 * 캡처는 시계가 고정된 채 열리므로 늘 같은 줄이 나온다.
 */
let sampleRowsCache: OpenChatRow[] | undefined
export function sampleRows(): OpenChatRow[] {
  sampleRowsCache ??= buildSampleRows(now())
  return sampleRowsCache
}

/** 바꾼 값이 없음을 알아보는 표(같은 객체인지로 본다. 저장된 빈 배열은 다른 객체라 "모두 지움"으로 읽힌다) */
const NO_OVERRIDE: unknown[] = []

/** 저장된 줄이 있으면 그 줄, 없으면 계정에 따라 예시 줄 또는 빈 목록. 계정을 읽는 중이면 undefined */
export function useOpenChatRows(): OpenChatRow[] | undefined {
  const stored = useContent<unknown>(NOW_ROWS_KEY, NO_OVERRIDE)
  const sample = useSampleAccount()
  return useMemo(() => {
    if (stored !== NO_OVERRIDE) return sanitizeRows(stored)
    if (sample === undefined) return undefined
    return sample ? sampleRows() : []
  }, [stored, sample])
}
