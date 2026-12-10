import type { ReactNode } from 'react'
import { Avatar, SquircleFill } from '@/components/ui/Avatar'
import { Pressable } from '@/components/ui/Pressable'
import type { Friend } from '@/data/types'
import { u } from '@/lib/u'
import { ResultCard } from '@/screens/search/ResultCard'
import { AVATAR_SIZE, CARD_LEFT, DEFAULT_FACE } from '@/screens/search/metrics'

/*
 * 친구 카드(명세 1.7절, t093 문서 y 505..762): 아바타가 가로로 넷 + 나머지 수 칸("+18", 그 아래 "더보기").
 *   아바타: 위 599(카드 위 + 94), 84 x 84, x 56 / 184.3 / 312.6 / 440.9 / 569.2(간격 128.3)
 *   이름: 23.5u #1c1c1c, 줄중심 710(아바타 위 + 111. 우리 글꼴은 잉크가 줄 상자 가운데보다 1.5 위라 줄 상자를 1.5 내림),
 *         아바타 가운데에 맞춘 폭 112 상자 안 가운데 정렬,
 *         넘치면 "…"(넘친 이름은 상자 왼쪽 끝부터 채워진다: 1번 잉크 42..147 — CSS 의 가운데 정렬도 넘치면 앞에서 시작한다)
 *   나머지 수 칸: 아바타와 같은 모양(공용 SquircleFill — 모양 계산은 Avatar 한 곳), #ebebeb, "+ 18" 24u #626262(잉크 588..632, 줄중심 639.5)
 *   카드 아래 끝 762 = 이름 줄 상자 아래(728.5) + 33.5
 * 아바타·"더보기"를 누르면 어디로 가는지는 자료가 없다 → 눌림 표시만.
 * 친구가 넷 이하면 나머지 수 칸 없이 그 수만큼만 그린다(기준에는 넷보다 많은 경우만 있다).
 */

const SHOWN = 4
const PITCH = 128.3
const FIRST_LEFT = 56 - CARD_LEFT
/** 이름 상자 폭(아바타 가운데에 맞춤) */
const NAME_W = 112
/** 아바타 위 → 이름 줄 상자 위(줄 높이 34, 줄중심 = 아바타 위 + 112.5) */
const NAME_TOP = 112.5 - 17

export function FriendResults({ friends, loading }: { friends: Friend[]; loading: boolean }) {
  const rest = friends.length - SHOWN
  return (
    <ResultCard title="친구" bodyTop={94} bottomPad={33.5} testId="search-card-friends">
      <div className="relative" style={{ height: u(NAME_TOP + 34) }}>
        {friends.slice(0, SHOWN).map((friend, i) => (
          <FriendCell key={friend.id} index={i} label={friend.name} testId={`search-friend-${i}`}>
            {/* 불러오는 중(t091)에는 사진 대신 기본 그림 */}
            <Avatar spec={loading ? DEFAULT_FACE : friend.avatar} size={AVATAR_SIZE} className="block" />
          </FriendCell>
        ))}
        {rest > 0 && (
          <FriendCell index={SHOWN} label="더보기" testId="search-friends-more">
            <span className="relative flex size-84 items-center justify-center">
              <SquircleFill color="#ebebeb" size={AVATAR_SIZE} className="absolute inset-0" />
              {/* 수가 커져도(네 자리 "+ 1218" 이 칸 폭 84 의 약 75) 두 줄로 꺾이지 않게 */}
              <span className="relative fs-24 leading-30 whitespace-nowrap text-[#626262]" style={{ marginTop: u(-3) }}>
                + {rest}
              </span>
            </span>
          </FriendCell>
        )}
      </div>
    </ResultCard>
  )
}

function FriendCell({ index, label, testId, children }: { index: number; label: string; testId: string; children: ReactNode }) {
  const left = FIRST_LEFT + PITCH * index
  return (
    <div className="absolute top-0" style={{ left: u(left + AVATAR_SIZE / 2 - NAME_W / 2), width: u(NAME_W), height: u(NAME_TOP + 34) }} data-testid={testId}>
      <Pressable shape="rect" className="absolute inset-0">
        <span className="sr-only">{label}</span>
      </Pressable>
      <span className="pointer-events-none absolute top-0" style={{ left: u(NAME_W / 2 - AVATAR_SIZE / 2) }}>
        {children}
      </span>
      <p className="pointer-events-none absolute right-0 left-0 truncate text-center fs-23.5 leading-34 text-[#1c1c1c]" style={{ top: u(NAME_TOP) }}>
        {label}
      </p>
    </div>
  )
}
