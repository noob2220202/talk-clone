import { Editable } from '@/components/edit/Editable'
import { Pressable } from '@/components/ui/Pressable'
import { useImageSrc } from '@/data/images'
import { u } from '@/lib/u'
import { openAdsSheet } from '@/screens/feed/adSheets'
import type { FeedAd } from '@/screens/feed/content'
import { ACTIONS, AD, CONTENT_W, HEAD, PHOTO, SIDE, TEXT_LEFT } from '@/screens/feed/metrics'
import { type PostActionItem, PostActions } from '@/screens/feed/PostActions'
import { PostHeader } from '@/screens/feed/PostHeader'

/*
 * 피드 사이의 광고 게시물(docs/spec/feed.md 1.B·1.C). 머리는 일반 게시물과 같은 꼴(로고 · 광고주 이름 · "광고" · ⋯).
 *   머리 → 광고 카드(A+91, 높이 742): 그림 + 회색 "신청하기", 네 모서리 16 을 한 상자로 둥글림(나눈 값은 metrics.ts AD)
 *   → 글 두 줄(첫 줄 중심 = 카드 끝 + 40, 줄 간격 38) → 버튼 줄(마지막 줄 중심 + 41) → 64 → 다음 게시물.
 *   한 개 높이 1052 (22.42초 이름 잉크 210 → 다음 게시물 이름 잉크 1262).
 * 글자 굵기: "신청하기"·첫 줄은 500, 둘째 줄은 400. 같은 문자열로 잰 진하기(textfit)를 우리 캡처를 영상처럼 줄였다 키운 것과 견줬다
 *   (t022·22.42초 기준 신청하기 0.28·0.28, 첫 줄 0.27·0.28, 둘째 줄 0.24·0.25 / 우리 400 → 0.23·0.23·0.24, 500 → 0.28·0.28·0.29).
 *   글 크기는 모두 fs-27(textfit 27.0~27.3).
 * 버튼 글자·두 줄은 길면 한 줄로 자른다(긴 글은 기준에 없다 — 미확인). 두 줄 중 빈 줄은 그리지 않고,
 *   둘 다 비면 버튼 줄은 사진 아래와 같은 25 를 둔다(미확인).
 * 버튼 줄: 하트(+숫자가 있으면) · 공유. 광고는 하트 0 이라 숫자가 없다(2.2).
 * 로고·그림·버튼·⋯·하트·공유 모두 누른 뒤 모습이 기준에 없다 → 눌림 표시만.
 *
 * 편집: 광고는 화면 내용(content 표 'feed.ads', 기본값 content.ts FEED_ADS)이다. 편집 모드에서 누르면 광고 게시물 시트(adSheets.ts).
 *   그림은 자산 경로 또는 고른 사진('img:<id>')이라 useImageSrc 로 푼다(자산 경로는 그대로 — 평소 모습 그대로).
 *   그림이 없으면(시트에서 지움·읽는 중) 광고 그림 자리는 사진 자리와 같은 회색, 로고 자리는 비워 둔다(기준에 없는 모습이라 정한 것).
 */

/** 광고 게시물 부제의 고정 문구(21.87초) */
const AD_LABEL = '광고'

export function AdPostCard({ ad, n }: { ad: FeedAd; n: number }) {
  const logoSrc = useImageSrc(ad.logoSrc || undefined)
  const imageSrc = useImageSrc(ad.imageSrc || undefined)
  const actions: PostActionItem[] = [
    { action: 'like', count: ad.likeCount, testId: `feed-like-${n}` },
    { action: 'share', testId: `feed-share-${n}` },
  ]
  const lines = [
    { text: ad.title, weight: 'font-medium' },
    { text: ad.description, weight: 'font-normal' },
  ].filter((line) => line.text)

  return (
    <Editable onEdit={openAdsSheet}>
      <article data-testid={`feed-post-${n}`} style={{ paddingBottom: u(ACTIONS.gapBelow) }}>
        <PostHeader
          // 로고 그림에 흰 바탕이 들어 있어 둥근 모서리가 보이지 않는다(1.B). 자른 그대로 69x69 에 놓는다(바꾼 그림은 꽉 채워 자름)
          picture={logoSrc && <img src={logoSrc} alt="" draggable={false} className="block size-69 max-w-none object-cover" />}
          name={ad.advertiser}
          sub={AD_LABEL}
          moreTestId={`feed-more-${n}`}
        />
        <div
          className="overflow-hidden"
          style={{ marginTop: u(HEAD.mediaTop - HEAD.avatar), marginLeft: u(SIDE), width: u(CONTENT_W), borderRadius: u(AD.radius) }}
        >
          {/* 바꾼 그림이 비율이 달라도 자리를 채우도록 object-cover */}
          {imageSrc ? (
            <img
              src={imageSrc}
              alt=""
              draggable={false}
              className="block max-w-none object-cover"
              style={{ width: u(CONTENT_W), height: u(AD.imageHeight) }}
            />
          ) : (
            <div style={{ width: u(CONTENT_W), height: u(AD.imageHeight), backgroundColor: PHOTO.placeholder }} />
          )}
          <Pressable
            shape="rect"
            data-testid="feed-ad-apply"
            className="flex items-center justify-center fs-27 font-medium text-ink"
            style={{ width: u(CONTENT_W), height: u(AD.buttonHeight), backgroundColor: AD.buttonColor }}
          >
            {/* 긴 글자는 버튼 양옆 30 을 남기고 자른다 */}
            <span className="block truncate" style={{ maxWidth: u(CONTENT_W - SIDE * 2) }}>
              {ad.buttonLabel}
            </span>
          </Pressable>
        </div>
        {lines.length > 0 && (
          <div className="fs-27 text-ink" style={{ marginTop: u(AD.titleTop), marginLeft: u(TEXT_LEFT), width: u(CONTENT_W), lineHeight: u(AD.titleLineHeight) }}>
            {lines.map((line, i) => (
              <p key={i} className={`truncate ${line.weight}`}>
                {line.text}
              </p>
            ))}
          </div>
        )}
        <div style={{ marginTop: u(lines.length > 0 ? AD.gapAfterTitle : ACTIONS.gapAfterPhoto) }}>
          <PostActions items={actions} />
        </div>
      </article>
    </Editable>
  )
}
