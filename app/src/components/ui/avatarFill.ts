/**
 * 사진 대신 그린 빈 자리(AvatarSpec placeholder)의 색. 원본에서 개인 사진이던 자리에 우리가 정한 옅은 단색이다.
 * Avatar 가 쓰고, 프로필 사진 크게(ProfilePhotoPage)도 같은 색으로 720 x 720 자리를 그린다(docs/requests/video3-profile.md 3).
 * (Avatar.tsx 는 부품만 내보내야 빠른 새로 고침이 되므로 따로 둔다)
 */
export function placeholderFill(hue: number): string {
  return `hsl(${hue} 30% 80%)`
}
