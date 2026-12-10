/**
 * 프로필 이미지를 어떻게 그릴지 나타내는 값. 데이터 계층과 화면 부품이 함께 쓰는 약속이다.
 *
 * - default     : 앱 기본 프로필(색 배경 + 사람 실루엣). tone 은 기준 화면에서 본 세 가지 색(AvatarTone).
 * - image       : 그림 주소. 자산(/assets/...), 저장소에 넣은 사진의 참조('img:<id>', data/images.ts — 편집에서 고른 사진은 이것),
 *                 data: 주소. blob: 주소도 그려지지만 새로 고치면 사라지므로 데이터에 저장하지 않는다.
 * - placeholder : 원본에서는 개인 사진이던 자리. 개인정보를 옮기지 않기 위해 중립적인 색 면으로 대신한다.
 * - group       : 단체방. 구성원 프로필 2~4개를 작게 모아 그린다.
 */
/** 기본 프로필 배경색 종류. 기준 화면에서 본 것은 이 셋뿐이다(색 값은 components/ui/Avatar.tsx) */
export type AvatarTone = 'mint' | 'blue' | 'purple'

export type AvatarSpec =
  | { kind: 'default'; tone: AvatarTone }
  | { kind: 'image'; src: string }
  | { kind: 'placeholder'; hue: number }
  | { kind: 'group'; members: AvatarSpec[] }

/**
 * 그림을 정하지 않고 만든 사람·방의 그림(새 친구 시트·그림 없는 방·그림이 빠진 보낸 사람). 근거가 없어 정한 값(파랑 기본 그림,
 * docs/api/data.md E10). 여러 곳이 따로 적으면 한 곳만 바뀌어 서로 달라지므로 이 값 하나를 쓴다.
 */
export const DEFAULT_AVATAR: AvatarSpec = { kind: 'default', tone: 'blue' }

