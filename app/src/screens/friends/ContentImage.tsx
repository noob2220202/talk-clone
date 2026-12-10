import { Avatar, SquircleFill } from '@/components/ui/Avatar'

/*
 * 편집에서 고른 그림(화면 내용의 사진 칸)을 90 프로필 자리에 그리는 것.
 * 기준에서 잘라 온 자산 그림(흰 바탕 포함)은 쓰는 쪽이 원래 크기·자리 그대로 그리고, 이것은 그 밖의 경우만 맡는다:
 *   - 고른 사진('img:<id>' 등): 친구 아바타와 같은 모양(Avatar 의 사진)
 *   - 빈 글자(사진 칸을 "지우기"): 같은 모양의 옅은 회색 칸(정한 색, 소식 배너의 빈 자리와 같은 #f4f4f4)
 */
export const EMPTY_IMAGE_FILL = '#f4f4f4'

export function PickedAvatar({ src, size = 90 }: { src: string; size?: number }) {
  return src ? <Avatar spec={{ kind: 'image', src }} size={size} /> : <SquircleFill color={EMPTY_IMAGE_FILL} size={size} />
}
