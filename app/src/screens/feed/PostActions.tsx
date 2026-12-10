import type { ReactNode } from 'react'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { CommentIcon, HeartIcon, SaveIcon, ShareIcon } from '@/screens/feed/icons'
import { ACTIONS } from '@/screens/feed/metrics'

/*
 * 게시물 아래 버튼 줄(높이 36). docs/spec/feed.md 2.2.
 *
 * 가로 배치 규칙(잰 잉크 위치를 모두 설명하는 가장 단순한 꼴):
 *   - 아이콘마다 폭 45 칸, 잉크가 칸 가운데. 첫 칸은 x 30.5 에서 시작(하트 잉크 32..73, 가운데 53).
 *   - 숫자가 있으면 칸 오른쪽 끝 + 7.5 에 숫자, 다음 칸은 숫자 끝 + 30. 숫자가 없으면 다음 칸은 칸 끝 + 30.
 *     예) 게시물 4: 하트 30.5..75.5 · "12" · 댓글 142.9.. · "1" · 공유 240.6.. · 저장 315.6..  (잉크 가운데 잰 값 53·166·263.5·339)
 * 숫자: fs-27 400, 0 이면 쓰지 않는다(댓글 0 은 게시물 1·3 에서, 하트 0 은 광고에서 봄). 자릿수가 늘면 그만큼 뒤 아이콘이 밀린다.
 *   숫자의 줄중심은 줄 가운데보다 약 1 위(textfit: "2" 1278.3 / 줄 가운데 1280, "12" 1134.6 / 1135.5, "18" 799.8 / 800).
 * 누른 뒤 모습(하트가 채워지는지 등)과 결과 화면은 기준에 없다 → 눌림 표시만(명세 7절).
 */

export type PostAction = 'like' | 'comment' | 'share' | 'save'

const ICONS: Record<PostAction, { icon: ReactNode; label: string }> = {
  like: { icon: <HeartIcon />, label: '좋아요' },
  comment: { icon: <CommentIcon />, label: '댓글' },
  share: { icon: <ShareIcon />, label: '공유' },
  save: { icon: <SaveIcon />, label: '저장' },
}

export type PostActionItem = {
  action: PostAction
  /** 아이콘 뒤 숫자. 없거나 0 이면 쓰지 않는다 */
  count?: number
  testId?: string
}

export function PostActions({ items }: { items: PostActionItem[] }) {
  return (
    <div className="flex items-center" style={{ height: u(ACTIONS.height), paddingLeft: u(ACTIONS.firstLeft) }}>
      {items.map(({ action, count, testId }, i) => (
        <div key={action} className="flex items-center" style={i > 0 ? { marginLeft: u(ACTIONS.groupGap) } : undefined}>
          <Pressable
            shape="circle"
            aria-label={ICONS[action].label}
            data-testid={testId}
            className="flex items-center justify-center text-ink"
            style={{ width: u(ACTIONS.iconBox), height: u(ACTIONS.height) }}
          >
            {ICONS[action].icon}
          </Pressable>
          {count ? (
            <span className="relative -top-1 fs-27 leading-36 text-ink" style={{ marginLeft: u(ACTIONS.countGap) }}>
              {count}
            </span>
          ) : null}
        </div>
      ))}
    </div>
  )
}
