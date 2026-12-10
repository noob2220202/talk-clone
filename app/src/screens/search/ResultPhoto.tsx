import { useImageSrc } from '@/data/images'
import { u } from '@/lib/u'
import { CARD_LEFT } from '@/screens/search/metrics'

/*
 * 예약·쇼핑 줄 왼쪽의 사진(명세 1.11·1.12절): x 54, 폭 233, 모서리 10, 줄 위에 붙는다.
 * 사진의 가는 테두리(#e8e8e8 근처)는 잘라 온 그림 안에 들어 있다.
 * 사진이 없으면(사람이 찍힌 사진이라 옮기지 않은 자리, 편집에서 사진을 뺀 줄) 같은 자리에 옅은 회색 면을 둔다.
 * 그 색은 기준에 없어 정한 값이다(명세 1.10절 채널 로고 자리표시의 "#e5e5e5 정도"와 같게).
 * 편집에서 고른 사진('img:<id>')은 useImageSrc 로 읽는다. 읽는 동안·지워진 사진은 회색 자리(Avatar 의 사진 실패와 같은 생각).
 */
const PHOTO_LEFT = 54 - CARD_LEFT
const PLACEHOLDER_BG = '#e5e5e5'

export function ResultPhoto({ src: ref, height }: { src?: string; height: number }) {
  const src = useImageSrc(ref || undefined)
  const box = { left: u(PHOTO_LEFT), height: u(height) }
  if (!src) {
    return <span aria-hidden className="pointer-events-none absolute top-0 w-233 r-10" style={{ ...box, backgroundColor: PLACEHOLDER_BG }} />
  }
  return <img src={src} alt="" draggable={false} className="pointer-events-none absolute top-0 w-233 max-w-none r-10 object-cover" style={box} />
}
