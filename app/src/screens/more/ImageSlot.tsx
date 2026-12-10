import { useImageSrc } from '@/data/images'

/*
 * 그림 한 장 또는 그 그림의 빈 자리. 크기·모서리는 부르는 쪽이 className 으로 정한다(같은 크기·모서리의 빈 자리).
 * 빈 자리 색 #e9e9e9 = 영상3 f2639(k063)에서 그림이 아직 안 그려진 상품 칸의 색. 영상에만 있어 스크린샷이 없는 그림,
 * 편집 모드에서 "지우기"한 그림이 이 자리로 보인다. 편집 모드에서 그림을 넣으면 자리를 꽉 채운다(비율이 다르면 잘림).
 */
export const SLOT_COLOR = '#e9e9e9'

type ImageSlotProps = {
  /** 자산 경로 또는 'img:<id>'. 없으면 빈 자리 */
  src?: string
  className: string
  testId?: string
}

export function ImageSlot({ src, className, testId }: ImageSlotProps) {
  const url = useImageSrc(src)
  if (url) return <img src={url} alt="" draggable={false} data-testid={testId} className={`block object-cover ${className}`} />
  return <span aria-hidden="true" data-testid={testId} className={`block ${className}`} style={{ backgroundColor: SLOT_COLOR }} />
}
