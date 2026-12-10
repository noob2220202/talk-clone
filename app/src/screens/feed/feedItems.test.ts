import { describe, expect, it } from 'vitest'
import type { FeedPost } from '@/data/types'
import type { FeedAd } from '@/screens/feed/content'
import { withAds } from '@/screens/feed/feedItems'

const post = (id: string): FeedPost => ({
  id,
  authorId: 'friend',
  kind: 'post',
  createdAt: 0,
  photos: [],
  likeCount: 0,
  commentCount: 0,
  authorName: '이름',
  authorAvatar: { kind: 'placeholder', hue: 0 },
})
const ad = (position: number): FeedAd => ({
  id: `ad-${position}`,
  position,
  advertiser: '광고주',
  logoSrc: '',
  imageSrc: '',
  buttonLabel: '',
  title: '',
  description: '',
  likeCount: 0,
})
const order = (posts: FeedPost[], ads: FeedAd[]) =>
  withAds(posts, ads).map((item) => (item.kind === 'post' ? item.post.id : `ad${item.ad.position}`))

describe('withAds (광고를 게시물 사이에 끼우기)', () => {
  it('기준 순서: 게시물 2개 뒤에 광고(docs/spec/feed.md 2.3)', () => {
    expect(order(['a', 'b', 'c', 'd', 'e'].map(post), [ad(2)])).toEqual(['a', 'b', 'ad2', 'c', 'd', 'e'])
  })
  it('게시물이 딱 그 자리까지면 맨 끝에 붙는다', () => {
    expect(order(['a', 'b'].map(post), [ad(2)])).toEqual(['a', 'b', 'ad2'])
  })
  it('게시물이 모자라면(빈 계정·불러오는 중) 광고를 뺀다', () => {
    expect(order([], [ad(2)])).toEqual([])
    expect(order([post('a')], [ad(2)])).toEqual(['a'])
  })
  it('광고가 여럿이면 각자 자리에(앞 광고 때문에 밀리지 않음)', () => {
    expect(order(['a', 'b', 'c', 'd'].map(post), [ad(1), ad(3)])).toEqual(['a', 'ad1', 'b', 'c', 'ad3', 'd'])
  })
  it('같은 자리의 광고는 목록 순서대로(편집 시트에서 정한 순서)', () => {
    const ids = withAds(['a', 'b'].map(post), [{ ...ad(1), id: 'first' }, { ...ad(1), id: 'second' }]).map((item) =>
      item.kind === 'post' ? item.post.id : item.ad.id,
    )
    expect(ids).toEqual(['a', 'first', 'second', 'b'])
  })
})
