import { openEditSheet } from '@/components/edit/editSheets'
import { EDIT_COUNT_MAX } from '@/components/edit/editTheme'
import type { Field } from '@/components/edit/editTypes'
import { resetContentAction } from '@/components/edit/resetContentAction'
import { readContent } from '@/data/content'
import { setContent } from '@/data/edit'
import { newId } from '@/data/newId'
import { FEED_ADS, FEED_ADS_KEY, FEED_BANNER, FEED_BANNER_KEY, type FeedAd, sanitizeAds, sanitizeBanner } from '@/screens/feed/content'

/*
 * 소식의 광고 편집 시트(docs/EDITING.md 1절 "화면 내용", 4절 feed "광고 게시물은 content.ts").
 *   openBannerSheet()   맨 위 광고 배너를 누르면: 그림 바꾸기, "기본값으로", "광고 게시물 고치기"
 *   openAdsSheet()      게시물 사이 광고 게시물을 누르면: 광고 게시물 목록(더하기·빼기·순서), "기본값으로"
 * 기본값은 content.ts(FEED_BANNER, FEED_ADS)이고 바꾼 값만 저장소 content 표에 둔다(setContent). "기본값으로"는 그 값을 지운다(resetContent).
 *
 * 배너 시트에 "광고 게시물 고치기"를 둔 까닭: 광고 게시물은 앞에 게시물이 그 수만큼 있어야 보이고(feedItems.ts),
 * 목록에서 모두 빼면 누를 광고가 남지 않는다. 그때도 배너(늘 보임)를 거쳐 다시 넣거나 기본값으로 되돌릴 수 있게.
 */

/** 배너 시트 값. 그림을 "지우기" 하면 undefined(→ 저장은 빈 글자: 회색 자리만) */
type BannerView = { src?: string; label: string }

/** 광고 게시물 한 개(시트 안). 그림 칸은 "지우기" 하면 undefined 가 된다 */
export type AdView = Omit<FeedAd, 'logoSrc' | 'imageSrc'> & { logoSrc?: string; imageSrc?: string }

/** 저장된 광고 → 시트 값(빈 글자 그림은 "사진 없음"으로 보이게 undefined) */
export function toAdView(ad: FeedAd): AdView {
  return { ...ad, logoSrc: ad.logoSrc || undefined, imageSrc: ad.imageSrc || undefined }
}

/** 시트 값 → 저장할 광고. 모든 칸을 채워 저장한다(저장소는 배열인지만 보므로 — content.ts sanitizeAds) */
export function fromAdView(view: AdView): FeedAd {
  return sanitizeAds([{ ...view, logoSrc: view.logoSrc ?? '', imageSrc: view.imageSrc ?? '' }])[0]
}

/** "추가" 로 생기는 새 광고: 게시물 2개 뒤(기준의 광고 자리, docs/spec/feed.md 2.3), 글·그림은 비어 있다 */
export function newAdView(): AdView {
  return { id: newId('ad'), position: 2, advertiser: '', buttonLabel: '', title: '', description: '', likeCount: 0 }
}

/** 광고 게시물 한 개의 필드(위에서부터 화면에 보이는 차례) */
const AD_FIELDS: Field[] = [
  { kind: 'number', key: 'position', label: '자리(게시물 몇 개 뒤)', min: 0, max: 999, help: '앞의 게시물이 그 수만큼 없으면 보이지 않습니다. 0 이면 배너 바로 아래.' },
  { kind: 'text', key: 'advertiser', label: '광고주 이름' },
  { kind: 'image', key: 'logoSrc', label: '광고주 로고', shape: 'rounded', help: '69 × 69 자리에 꽉 채워 보입니다.' },
  { kind: 'image', key: 'imageSrc', label: '광고 그림', shape: 'rect', help: '660 × 660 자리에 꽉 채워 보입니다(비율이 다르면 잘림).' },
  { kind: 'text', key: 'buttonLabel', label: '그림 아래 단추 글자' },
  { kind: 'text', key: 'title', label: '첫 줄(굵게)', help: '비우면 그 줄을 그리지 않습니다.' },
  { kind: 'text', key: 'description', label: '둘째 줄', help: '비우면 그 줄을 그리지 않습니다.' },
  { kind: 'number', key: 'likeCount', label: '하트 수', min: 0, max: EDIT_COUNT_MAX, help: '0 이면 숫자를 쓰지 않습니다.' },
]

/** 편집 모드에서 맨 위 광고 배너를 누르면 */
export function openBannerSheet(): void {
  // 화면(FeedBanner)과 같은 값으로 연다: 옛 기본 그림 경로면 지금 기본 그림(content.ts sanitizeBanner)
  const current = sanitizeBanner(readContent<unknown>(FEED_BANNER_KEY, FEED_BANNER))
  openEditSheet<BannerView>({
    title: '소식 배너',
    value: { src: current.src || undefined, label: current.label },
    fields: [{ kind: 'image', key: 'src', label: '배너 그림', shape: 'rect', help: '660 × 187 자리에 꽉 채워 보입니다(비율이 다르면 잘림).' }],
    // label(화면 읽기용 이름)은 보이지 않는 글자라 필드로 두지 않고 그대로 넘긴다
    onSave: (v) => setContent(FEED_BANNER_KEY, { src: v.src ?? '', label: v.label || FEED_BANNER.label }),
    actions: [
      resetContentAction(FEED_BANNER_KEY),
      { label: '광고 게시물 고치기', onPress: () => openAdsSheet() },
    ],
    testId: 'edit-sheet-feed-banner',
  })
}

/** 편집 모드에서 광고 게시물을 누르면(또는 배너 시트의 "광고 게시물 고치기") */
export function openAdsSheet(): void {
  const current = sanitizeAds(readContent<readonly unknown[]>(FEED_ADS_KEY, FEED_ADS))
  openEditSheet<{ ads: AdView[] }>({
    title: '광고 게시물',
    value: { ads: current.map(toAdView) },
    fields: [{ kind: 'list', key: 'ads', label: '광고 게시물', item: AD_FIELDS, newItem: newAdView, help: '모두 빼면 광고 게시물이 없어집니다.' }],
    onSave: (v) => setContent(FEED_ADS_KEY, v.ads.map(fromAdView)),
    actions: [resetContentAction(FEED_ADS_KEY)],
    testId: 'edit-sheet-feed-ads',
  })
}
