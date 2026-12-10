import { useMemo } from 'react'
import { useContent } from '@/data/content'
import { CHANNEL_AD, GAME, MORE_AD, MORE_CONTENT_KEY, WEATHER } from '@/screens/more/content'
import { NOW_CARDS } from '@/screens/more/nowCards'
import {
  sanitizeAd,
  sanitizeChannelAd,
  sanitizeGame,
  sanitizeNowCards,
  sanitizeServicePages,
  sanitizeWeather,
} from '@/screens/more/sanitize'
import { SERVICE_PAGES } from '@/screens/more/services'

/*
 * 화면 부품이 쓰는 내용 읽기. 저장값이 없으면 기본값 객체를 그대로 돌려주고(편집 안 한 화면은 기본값과 똑같다),
 * 저장값이 있으면 sanitize.ts 로 고른 값을 돌려준다.
 */
function useSanitized<T>(key: string, defaults: T, sanitize: (v: unknown) => T): T {
  const stored = useContent<unknown>(key, defaults)
  return useMemo(() => (stored === defaults ? defaults : sanitize(stored)), [stored, defaults, sanitize])
}

export const useServicePages = () => useSanitized(MORE_CONTENT_KEY.services, SERVICE_PAGES, sanitizeServicePages)
export const useMoreAd = () => useSanitized(MORE_CONTENT_KEY.ad, MORE_AD, sanitizeAd)
export const useNowCards = () => useSanitized(MORE_CONTENT_KEY.nowCards, NOW_CARDS, sanitizeNowCards)
export const useWeather = () => useSanitized(MORE_CONTENT_KEY.weather, WEATHER, sanitizeWeather)
export const useChannelAd = () => useSanitized(MORE_CONTENT_KEY.channelAd, CHANNEL_AD, sanitizeChannelAd)
export const useGame = () => useSanitized(MORE_CONTENT_KEY.game, GAME, sanitizeGame)
