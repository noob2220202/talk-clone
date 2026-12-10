import { Editable } from '@/components/edit/Editable'
import { Avatar } from '@/components/ui/Avatar'
import type { FeedPost } from '@/data/types'
import { formatPostTime } from '@/lib/time'
import { u } from '@/lib/u'
import { ACTIONS, BODY_TEXT, CONTENT_W, HEAD, TEXT_LEFT } from '@/screens/feed/metrics'
import { type PostActionItem, PostActions } from '@/screens/feed/PostActions'
import { PostHeader } from '@/screens/feed/PostHeader'
import { PostPhotos } from '@/screens/feed/PostPhotos'
import { openPostSheet } from '@/screens/feed/postSheet'

/*
 * 게시물 한 개(친구가 올린 글, 프로필 업데이트 글). docs/spec/feed.md 2.1 의 세로 배치를 위에서부터 차례로 쌓는다.
 *   머리(69) → 22 → 사진(A+91) → [본문: 첫 줄 중심 = 사진 끝 + 39.5, 줄 간격 33] → 버튼 줄(36) → 64 → 다음 게시물
 *   버튼 줄 윗변 = 본문 마지막 줄 중심 + 41.5, 본문이 없으면 사진 끝 + 25.
 * 내용(이름·사진·글·숫자)이 바뀌어도 같은 규칙으로 쌓이므로 높이는 저절로 정해진다
 *   (1:1 사진·본문 없음 876, 4:5·본문 2줄 1130, 4:5·본문 1줄 1097 — 기준과 같다. 잰 곳은 metrics.ts 맨 위).
 *
 * 종류별 차이(2.2):
 *   - 프로필 업데이트: 부제 "N일 전 · 프로필 업데이트", 버튼은 하트·댓글뿐(공유·저장 없음).
 *   - 일반 글: 부제는 날짜만, 버튼은 하트·댓글·공유·저장.
 * 본문은 적은 줄바꿈·띄어쓰기를 그대로 살린다. 긴 줄은 낱말 단위로 넘기고(break-keep), 한 낱말이 폭보다 길 때만 낱말 안에서 끊는다.
 *   기준의 본문은 모두 넘치지 않아 소식에서 본 적은 없다 — 채팅 목록·말풍선이 같은 규칙이라(chats RoomPreview 의 근거) 따랐다(미확인).
 * 최대 줄 수·"더보기" 접힘은 기준에 없어(본문이 모두 2줄 이하) 접지 않는다(미확인).
 *
 * 시각("3일 전", "11월 27일")은 앱 시계의 지금(now)으로 계산한다. now 는 목록(FeedPanel)이 useNow() 로 한 번 받아 넘긴다
 *   → 편집 메뉴에서 시계를 옮기면 바로, 그 밖에는 30초마다 다시 계산된다(게시물마다 타이머를 두지 않으려고 — docs/requests/edit-data.md 1).
 * 편집 모드에서 게시물을 누르면(어디를 눌러도) 게시물 시트가 열린다(postSheet.ts). 꺼져 있으면 Editable 은 article 을 그대로 돌려준다.
 */

/** 프로필 업데이트형 게시물 부제의 고정 문구(t006) */
const PROFILE_UPDATE = '프로필 업데이트'

/** n: 피드에서의 순서(광고 포함, 1부터). 검수용 이름에 쓴다(docs/spec/feed.md 8절). now: 시각 표기의 '지금'(ms, useNow) */
export function PostCard({ post, n, now }: { post: FeedPost; n: number; now: number }) {
  const time = formatPostTime(post.createdAt, now)
  const sub = post.kind === 'profileUpdate' ? `${time} · ${PROFILE_UPDATE}` : time
  const hasPhotos = post.photos.length > 0
  // 띄어쓰기·줄바꿈만 있는 글은 글이 없는 것으로 본다(빈 줄만 그려지는 자리가 생기지 않게)
  const text = post.text?.trim() ? post.text : undefined

  const actions: PostActionItem[] = [
    { action: 'like', count: post.likeCount, testId: `feed-like-${n}` },
    { action: 'comment', count: post.commentCount, testId: `feed-comment-${n}` },
  ]
  if (post.kind === 'post') {
    actions.push({ action: 'share', testId: `feed-share-${n}` }, { action: 'save', testId: `feed-save-${n}` })
  }

  return (
    <Editable onEdit={() => openPostSheet(post)}>
      <article data-testid={`feed-post-${n}`} style={{ paddingBottom: u(ACTIONS.gapBelow) }}>
        <PostHeader
          picture={<Avatar spec={post.authorAvatar} size={HEAD.avatar} />}
          name={post.authorName}
          sub={sub}
          moreTestId={`feed-more-${n}`}
        />
        {hasPhotos && (
          <div style={{ marginTop: u(HEAD.mediaTop - HEAD.avatar) }}>
            <PostPhotos photos={post.photos} />
          </div>
        )}
        {text && (
          // 사진이 없는 글은 기준에 없다 → 글이 사진 자리(A+91)에서 시작한다(미확인)
          <p
            className="fs-27 whitespace-pre-wrap break-keep wrap-anywhere text-ink"
            style={{
              marginTop: u(hasPhotos ? BODY_TEXT.top : HEAD.mediaTop - HEAD.avatar),
              marginLeft: u(TEXT_LEFT),
              width: u(CONTENT_W),
              lineHeight: u(BODY_TEXT.lineHeight),
            }}
          >
            {text}
          </p>
        )}
        <div style={{ marginTop: u(text ? ACTIONS.gapAfterText : ACTIONS.gapAfterPhoto) }}>
          <PostActions items={actions} />
        </div>
      </article>
    </Editable>
  )
}
