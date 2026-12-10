/**
 * [담당: data] 더미에서 쓰는 프로필 그림 값(AvatarSpec, data/avatar.ts).
 * - 기본 프로필의 색은 기준에서 세 가지가 보인다: 민트(friends.jpg 내 프로필), 파랑(friends.jpg 생일 줄), 연보라(video1 t016).
 *   tone 이름 'mint' | 'blue' | 'purple' 을 실제 색으로 바꾸는 일은 Avatar 부품(ui 담당)이 한다.
 * - 원본에서 개인 사진이던 자리는 placeholder(색 면)로 둔다. hue 는 자리마다 달라 보이게 하려는 값일 뿐 근거가 없다.
 */
import type { AvatarSpec } from '@/data/avatar'

export type DefaultTone = 'mint' | 'blue' | 'purple'

export const DEFAULT_TONES: readonly DefaultTone[] = ['mint', 'blue', 'purple']

export function tone(t: DefaultTone): AvatarSpec {
  return { kind: 'default', tone: t }
}

export function photo(hue: number): AvatarSpec {
  return { kind: 'placeholder', hue }
}

export function group(...members: AvatarSpec[]): AvatarSpec {
  return { kind: 'group', members }
}
