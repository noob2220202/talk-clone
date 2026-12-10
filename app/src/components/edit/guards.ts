import type { PersonRef } from '@/components/edit/editTypes'
import type { AvatarSpec } from '@/data/avatar'

/*
 * 편집 시트의 값은 key 로 읽기 때문에 형이 unknown 이다. 필드가 그 값을 쓰기 전에 모양을 확인하는 함수들.
 * 모양이 틀린 값이 들어와도 시트가 깨지지 않고 "없음"으로 보이게 한다.
 */

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

export function isAvatarSpec(v: unknown): v is AvatarSpec {
  if (!isObject(v)) return false
  switch (v.kind) {
    case 'default':
      return v.tone === 'mint' || v.tone === 'blue' || v.tone === 'purple'
    case 'image':
      return typeof v.src === 'string'
    case 'placeholder':
      return typeof v.hue === 'number'
    case 'group':
      return Array.isArray(v.members)
    default:
      return false
  }
}

export function isPersonRef(v: unknown): v is PersonRef {
  return (
    isObject(v) &&
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    isAvatarSpec(v.avatar) &&
    (v.kind === 'me' || v.kind === 'friend' || v.kind === 'other')
  )
}

/** 실패 알림에 보일 글. Error 의 message 가 있으면 그것, 없으면 fallback */
export function messageOf(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback
}
