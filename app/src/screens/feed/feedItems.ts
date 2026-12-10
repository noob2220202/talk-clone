import type { FeedPost } from '@/data/types'
import type { FeedAd } from '@/screens/feed/content'

/** 피드에 차례로 그리는 것: 게시물 또는 광고 게시물 */
export type FeedItem = { kind: 'post'; post: FeedPost } | { kind: 'ad'; ad: FeedAd }

/**
 * 게시물 사이에 광고를 끼운다(docs/spec/feed.md 2.3: 게시물 2개 뒤에 광고).
 * 광고는 그 앞에 와야 할 게시물이 다 있을 때만 끼운다. 게시물이 모자라면(빈 계정, 불러오는 중) 광고를 빼서
 *   - 게시물을 불러오는 짧은 동안 광고가 배너 바로 아래에 떴다가 밀려 내려가지 않고,
 *   - 게시물이 0개면 배너만 남는다(빈 피드의 모습은 기준에 없어 정한 규칙이다).
 */
export function withAds(posts: FeedPost[], ads: FeedAd[]): FeedItem[] {
  const items: FeedItem[] = posts.map((post) => ({ kind: 'post', post }))
  // 뒤쪽 자리부터 끼워야 앞에서 끼운 광고 때문에 자리가 밀리지 않는다.
  // 같은 자리끼리는 목록 뒤쪽 것부터 끼운다 → 화면에 목록 순서대로 나온다(편집 시트에서 정한 순서).
  const order = ads.map((ad, i) => ({ ad, i })).sort((a, b) => b.ad.position - a.ad.position || b.i - a.i)
  for (const { ad } of order) {
    if (ad.position <= posts.length) items.splice(ad.position, 0, { kind: 'ad', ad })
  }
  return items
}
