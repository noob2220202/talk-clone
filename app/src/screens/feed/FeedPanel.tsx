import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { getFlag } from '@/app/flags'
import { EditAddButton } from '@/components/edit/EditAddButton'
import { useContent } from '@/data/content'
import { useFeedPosts, useMe } from '@/data/hooks'
import { useNow } from '@/lib/clock'
import { u } from '@/lib/u'
import { AdPostCard } from '@/screens/feed/AdPostCard'
import { FEED_ADS, FEED_ADS_KEY, sanitizeAds } from '@/screens/feed/content'
import { FeedBanner } from '@/screens/feed/FeedBanner'
import { withAds } from '@/screens/feed/feedItems'
import { FeedSkeleton } from '@/screens/feed/FeedSkeleton'
import { FIRST_POST_GAP } from '@/screens/feed/metrics'
import { PostCard } from '@/screens/feed/PostCard'
import { openNewPostSheet } from '@/screens/feed/postSheet'

/*
 * 소식(피드) 보기의 본문. 친구 탭(FriendsTab)이 주소 /friends?view=feed 일 때 TabScreen 의 본문 자리에 그린다.
 * 상단바·칩 줄·하단 탭·친구 ↔ 소식 전환은 친구 탭 몫이라 여기에는 본문만 있다.
 *
 * 위에서부터: 광고 배너 → 게시물들(사이에 광고 게시물이 끼어 있다). 게시물 사이·배너 아래에 구분선이나 회색 띠는 없다
 * (t006 x 360 세로줄이 배너 끝 449 ~ 사진 577, 사진 끝 1238 ~ 1406 모두 흰색). docs/spec/feed.md 1.A·2.3.
 * 게시물은 데이터 층(useFeedPosts)에서 읽고, 광고 배너·광고 게시물은 화면 내용(content.ts 기본값 + 편집에서 바꾼 값, useContent)이다.
 * 게시물이 하나도 없으면(빈 계정) 오류 없이 배너만 그린다(광고를 끼우는 규칙은 feedItems.ts). 빈 피드의 안내 모습은 기준에 없어 만들지 않는다.
 * 피드 끝·아래로 당겨 새로 고침·더 불러오기는 영상에 없다(미확인). 게시물은 몇 개 되지 않아 가상화하지 않는다.
 *
 * 편집 모드(docs/EDITING.md 4절 feed, 쓰는 법 docs/api/feed.md): 게시물·광고·배너를 누르면 그 편집 시트, "+" 는 게시물 추가.
 *   "+" 는 소식이 지금 보기일 때만 둔다: 소식에서 친구로 넘어가는 0.3초 동안 이 본문이 밀려 나가며 남아 있어, 친구 보기의 "+" 와 겹치지 않게.
 * 시각 표기의 '지금'은 여기서 useNow() 로 한 번 받아 게시물에 넘긴다(시계를 옮기면 바로, 그 밖에는 30초마다 다시 계산).
 *
 * 플래그 feedLoading=true: 처음 불러오는 동안의 뼈대(1.L)로 고정한다(검사용. 기본 동작에서는 나오지 않는다).
 */

export function FeedPanel() {
  const posts = useFeedPosts()
  const storedAds = useContent<readonly unknown[]>(FEED_ADS_KEY, FEED_ADS)
  const ads = useMemo(() => sanitizeAds(storedAds), [storedAds])
  const now = useNow()
  const me = useMe()
  const [params] = useSearchParams()
  const isCurrentView = params.get('view') === 'feed'

  if (getFlag('feedLoading', false)) {
    return (
      <div className="bg-surface">
        <FeedBanner />
        <FeedSkeleton />
      </div>
    )
  }

  const items = withAds(posts, ads)
  return (
    <div className="bg-surface">
      <FeedBanner />
      <div style={{ marginTop: u(FIRST_POST_GAP) }}>
        {items.map((item, i) =>
          item.kind === 'post' ? (
            <PostCard key={item.post.id} post={item.post} n={i + 1} now={now} />
          ) : (
            <AdPostCard key={item.ad.id} ad={item.ad} n={i + 1} />
          ),
        )}
      </div>
      {/* 편집 모드에서만 그려지고, 화면 위 떠 있는 층으로 옮겨 그려진다(본문 배치를 밀지 않음) */}
      {isCurrentView && <EditAddButton label="게시물 추가" onPress={() => openNewPostSheet(me)} />}
    </div>
  )
}
