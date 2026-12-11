import { useMemo } from 'react'
import { Editable } from '@/components/edit/Editable'
import { Pressable } from '@/components/ui/Pressable'
import { useContent } from '@/data/content'
import { useImageSrc } from '@/data/images'
import { u } from '@/lib/u'
import { openBannerSheet } from '@/screens/feed/adSheets'
import { FEED_BANNER, FEED_BANNER_KEY, sanitizeBanner } from '@/screens/feed/content'
import { BANNER, CONTENT_W, PHOTO, SIDE } from '@/screens/feed/metrics'

/*
 * 소식 맨 위 광고 배너. t006 30,262,660,187 (본문 맨 위 251 에서 11 아래), 모서리 22, 테두리·그림자 없음(docs/spec/feed.md 1.A).
 * 글자까지 그림 한 장이다(자산). 영상에서는 들어올 때마다 그림이 바뀌지만(t006 배민B마트 · video1@20.4 돈워리 B마트) 규칙을 몰라 한 장으로 둔다:
 *   스크린샷에서 자른 그림이 있는 video1@20.4 쪽(friends.jpg 의 친구 보기 배너와 같은 그림 — content.ts FEED_BANNER).
 * 처음 들어올 때 배너가 서서히 나타나는 것(5.33~5.43초, 20.10~20.27초)은 그림을 늦게 받는 모습으로 보여 따라 하지 않았다.
 * 누른 장면이 없다 → 눌림 표시만. mix-blend-multiply: 누를 때 깔리는 회색이 그림에 가려지지 않게 한다(친구 보기 배너와 같은 방법).
 *
 * 편집: 그림은 화면 내용(content 표 'feed.banner', 기본값 content.ts FEED_BANNER)이다. 편집 모드에서 누르면 배너 시트(adSheets.ts).
 *   바꾼 그림은 비율이 달라도 자리(660x187)를 꽉 채워 자른다(object-cover — 기본 그림은 자리와 비율이 같아 평소 모습 그대로).
 *   그림이 없으면(시트에서 지움, 고른 사진을 읽는 중) 사진 자리와 같은 회색만 둔다(그림 없는 배너는 기준에 없어 정한 모습).
 *   저장된 값은 sanitizeBanner 로 다듬어 읽는다(옛 기본 그림 경로 → 지금 기본 그림, content.ts 에 까닭).
 */
export function FeedBanner() {
  const stored = useContent<unknown>(FEED_BANNER_KEY, FEED_BANNER)
  const banner = useMemo(() => (stored === FEED_BANNER ? FEED_BANNER : sanitizeBanner(stored)), [stored])
  const src = useImageSrc(banner.src || undefined)
  return (
    <Editable onEdit={openBannerSheet}>
      <Pressable
        shape="rect"
        aria-label={banner.label}
        data-testid="feed-banner"
        className="block overflow-hidden"
        style={{
          marginTop: u(BANNER.top),
          marginLeft: u(SIDE),
          width: u(CONTENT_W),
          height: u(BANNER.height),
          borderRadius: u(BANNER.radius),
          backgroundColor: src ? undefined : PHOTO.placeholder,
        }}
      >
        {src && (
          <img
            src={src}
            alt=""
            draggable={false}
            className="block max-w-none object-cover mix-blend-multiply"
            style={{ width: u(CONTENT_W), height: u(BANNER.height) }}
          />
        )}
      </Pressable>
    </Editable>
  )
}
