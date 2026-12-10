import { useMemo } from 'react'
import { useContent } from '@/data/content'
import { now } from '@/lib/clock'
import { buildSampleOpenRooms, OPEN_ROOMS_KEY, sanitizeOpenRooms, type OpenRoom } from '@/screens/room-open/content'
import { useSampleAccount } from '@/screens/now/useNowContent'

/*
 * 오픈채팅방 내용을 읽는 훅. 바꾼 값('now.openRooms')이 있으면 그것, 없으면 예시 데이터에서 시작한 계정이면 예시 두 방, 빈 계정이면 없음
 * (지금 탭 줄과 같은 규칙 — screens/now/useNowContent.ts).
 */

/** 예시 방은 처음 쓸 때의 앱 시계 기준으로 한 번 만든다(지금 탭 예시 줄과 같은 까닭) */
let sampleCache: OpenRoom[] | undefined
export function sampleOpenRooms(): OpenRoom[] {
  sampleCache ??= buildSampleOpenRooms(now())
  return sampleCache
}

const NO_OVERRIDE: unknown[] = []

/** 지금 오픈채팅방 목록. 계정을 읽는 중이면 undefined */
export function useOpenRooms(): OpenRoom[] | undefined {
  const stored = useContent<unknown>(OPEN_ROOMS_KEY, NO_OVERRIDE)
  const sample = useSampleAccount()
  return useMemo(() => {
    if (stored !== NO_OVERRIDE) return sanitizeOpenRooms(stored)
    if (sample === undefined) return undefined
    return sample ? sampleOpenRooms() : []
  }, [stored, sample])
}
