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

/**
 * 프로필 배경 자리(원본에서 개인 사진이던 자리): 한 색 면 SVG data URL. 흰 이름·상태 메시지가 그 위에 얹히므로
 * 흰 글자 아래 자리표시 색 #767676(흰 글자와 대비 약 4.5:1)으로 칠한다. 크기는 비율용이다(화면은 가운데 꽉 채움 — docs/spec/profile.md 2.4)
 */
export function backgroundPlaceholder(): string {
  return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1080' height='1440'%3E%3Crect width='1080' height='1440' fill='%23767676'/%3E%3C/svg%3E"
}

export function group(...members: AvatarSpec[]): AvatarSpec {
  return { kind: 'group', members }
}
