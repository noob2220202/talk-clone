import type { CSSProperties } from 'react'
import { useImageSrc } from '@/data/images'
import type { PostPhoto } from '@/data/types'
import { u } from '@/lib/u'
import { CONTENT_W, MULTI_PHOTO, PHOTO, SIDE } from '@/screens/feed/metrics'

/*
 * 게시물 사진 자리. 예시 데이터의 사진은 다른 사람의 것이라 옮기지 않고, 사진을 불러오기 전 자리(#f4f4f4, 모서리 22)로 그린다(docs/spec/feed.md 2.4).
 *   - 한 장: 폭 660, 높이는 사진 비율대로(기준에서 본 것: 1:1 → 660, 4:5 → 825).
 *     더 긴 사진을 4:5 로 자르는지는 미확인이라 자르지 않는다.
 *   - 여러 장: 가로로 넘기는 목록(t023 게시물 5: 첫 장 왼쪽 30, 둘째 장 왼쪽 617, 화면 오른쪽 밖으로 넘침).
 *     장 폭·틈·높이는 미확인 → 장 폭 577 · 틈 10, 높이는 모든 장을 첫 장 비율로 맞춘다(metrics.ts MULTI_PHOTO).
 * 편집에서 고른 사진(src = 'img:<id>')이 있으면 그 자리를 꽉 채워 그린다(object-cover: 편집 시트의 "1:1·4:5" 는 틀에 맞춰 자른다 — postSheet.ts).
 *   사진을 읽는 동안·지운 사진이면 회색 자리 그대로다(사진을 불러오기 전 모습과 같다).
 * 사진을 누른 장면이 없다 → 누를 수 없는 그림 자리로 둔다.
 */
export function PostPhotos({ photos }: { photos: PostPhoto[] }) {
  const first = photos[0]
  if (!first) return null
  const ratio = `${first.width} / ${first.height}`

  if (photos.length === 1) {
    return <PhotoBox as="div" src={first.src} style={{ marginLeft: u(SIDE), width: u(CONTENT_W), aspectRatio: ratio }} />
  }
  return (
    <ul className="flex items-start overflow-x-auto" style={{ gap: u(MULTI_PHOTO.gap), paddingInline: u(SIDE) }}>
      {photos.map((photo, i) => (
        <PhotoBox key={i} as="li" src={photo.src} className="shrink-0" style={{ width: u(MULTI_PHOTO.width), aspectRatio: ratio }} />
      ))}
    </ul>
  )
}

/**
 * 사진 한 칸: 회색 자리(모서리 22) + 사진이 있으면 그 위에 꽉 채운 그림.
 * 사진이 없으면 예전과 똑같은 요소 하나만 그린다(평소 화면 그대로). 사진이 있을 때만 relative·overflow-hidden 을 붙이고
 * 그림을 absolute 로 깐다: 칸의 높이가 aspect-ratio 로만 정해지므로, 그림이 흐름 안에 있으면 그림의 원래 크기가 칸을 늘릴 수 있다.
 */
function PhotoBox({ as: Tag, src, className, style }: { as: 'div' | 'li'; src?: string; className?: string; style: CSSProperties }) {
  const url = useImageSrc(src)
  const box: CSSProperties = { ...style, borderRadius: u(PHOTO.radius), backgroundColor: PHOTO.placeholder }
  if (!url) return <Tag className={className} style={box} />
  return (
    <Tag className={`${className ?? ''} relative overflow-hidden`} style={box}>
      <img src={url} alt="" draggable={false} className="absolute inset-0 block size-full max-w-none object-cover" />
    </Tag>
  )
}
