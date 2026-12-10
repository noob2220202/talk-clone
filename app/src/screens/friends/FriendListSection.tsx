import { memo, useMemo, useRef } from 'react'
import { Virtuoso } from 'react-virtuoso'
import { useUnitPx } from '@/app/unit'
import { useTabScroller } from '@/components/chrome/tabScroller'
import { Pressable } from '@/components/ui/Pressable'
import { useContent } from '@/data/content'
import type { Friend } from '@/data/types'
import { u } from '@/lib/u'
import { PickedAvatar } from '@/screens/friends/ContentImage'
import { openShortcutsSheet } from '@/screens/friends/contentSheets'
import { FRIENDS_CONTENT_KEY, isAssetSrc, LIST_SHORTCUTS, sanitizeShortcuts } from '@/screens/friends/content'
import { FriendRow } from '@/screens/friends/FriendRow'
import { IndexBar } from '@/screens/friends/IndexBar'
import { ListRow } from '@/screens/friends/ListRow'
import { ROW_H } from '@/screens/friends/metrics'
import { SectionHeader } from '@/screens/friends/SectionHeader'

/*
 * "친구 N" 구역: 머리줄(정렬 칩) → 추천친구 줄 → 채널 줄 → 친구 줄들(가나다순) + 오른쪽 색인 막대.
 * 근거: video1 t010(머리줄·추천친구·채널), t012(친구 줄), t016(색인 끌기).
 * 친구가 1496명이라 줄은 react-virtuoso 로 화면 근처만 그린다(줄 높이가 모두 123 이라 fixedItemHeight 로 알려 준다).
 * friends: 친구 전체, 가나다순(데이터 층의 useFriends). count: 머리줄 숫자(useFriendCount, 처음 읽기 전에는 없음).
 * 친구가 0명이면 머리줄("친구 0")과 고정 줄 두 개만 남고 색인 막대는 없다(빈 목록의 모습은 기준에 없어 따로 만들지 않았다).
 * 고정 줄(추천친구·채널)은 화면 내용(friends.listShortcuts)이라 useContent 로 읽고, 편집 모드에서 누르면 그 목록 시트가 열린다.
 * 친구 줄은 편집 모드에서 누르면 친구 시트(FriendRow).
 */
type FriendListSectionProps = {
  friends: Friend[]
  count: number | undefined
  /** 친구 줄 목록을 그릴지(본문을 숨겨 둔 동안은 false. FriendsPanel 에 까닭) */
  showList: boolean
  showIndexBar: boolean
}

export function FriendListSection({ friends, count, showList, showIndexBar }: FriendListSectionProps) {
  const names = useMemo(() => friends.map((f) => f.name), [friends])
  const listRef = useRef<HTMLDivElement>(null)
  const stored = useContent<readonly unknown[]>(FRIENDS_CONTENT_KEY.listShortcuts, LIST_SHORTCUTS)
  const shortcuts = useMemo(() => (stored === LIST_SHORTCUTS ? LIST_SHORTCUTS : sanitizeShortcuts(stored)), [stored])

  return (
    <section>
      <SectionHeader title="친구" count={count} toggleTestId="friends-section-toggle-friends">
        <SortPill />
      </SectionHeader>
      {shortcuts.map((item) => (
        <ListRow
          key={item.key}
          label={`${item.title} ${item.count}`}
          testId={`friends-${item.key}`}
          onEdit={openShortcutsSheet}
          avatar={isAssetSrc(item.avatarSrc) ? <AssetAvatar src={item.avatarSrc} height={item.avatarHeight} /> : <PickedAvatar src={item.avatarSrc} />}
          title={<TitleWithCount title={item.title} count={item.count} />}
        />
      ))}
      <div ref={listRef}>{showList && <FriendList friends={friends} />}</div>
      {showIndexBar && <IndexBar names={names} listRef={listRef} />}
    </section>
  )
}

/**
 * 가상화한 친구 줄 목록. memo: 보기만 바뀔 때(색인 막대를 그릴지 등) 목록을 다시 그리지 않게 한다 —
 * 보기를 바꾸는 순간 할 일이 많으면 밀려 나가는 움직임의 첫 프레임들이 늦어진다(ViewSlider).
 */
const FriendList = memo(function FriendList({ friends }: { friends: Friend[] }) {
  const scroller = useTabScroller()
  const unit = useUnitPx()
  if (!scroller) return null // 처음 한 번은 스크롤 요소가 아직 없다
  return (
    <Virtuoso
      customScrollParent={scroller}
      data={friends}
      fixedItemHeight={ROW_H * unit}
      // 빠르게 밀 때 빈 줄이 보이지 않게 화면 위아래로 몇 줄 더 그려 둔다(정한 값)
      increaseViewportBy={ROW_H * unit * 4}
      computeItemKey={(_, friend) => friend.id}
      itemContent={(_, friend) => <FriendRow friend={friend} />}
    />
  )
})

/** 자른 그림(흰 바탕 포함, #03 에서 90 x 90) 아바타. 90 자리의 왼쪽 위에 원래 크기로 놓는다 */
function AssetAvatar({ src, height }: { src: string; height: number }) {
  return <img src={src} alt="" draggable={false} className="block w-90 max-w-none mix-blend-multiply" style={{ height: u(height) }} />
}

/**
 * "추천친구 34", "채널 26": 제목(29.5u 400 #191919) + 회색 숫자(30u 400 #767676).
 * 잉크 사이: 추천친구 끝 250 → 35 시작 260, 채널 끝 194 → 26 시작 206 (영상 ±2).
 * screenshots3 #03 으로 다시 잼: 줄 글자 잉크 144..292 · 144..237, textfit 29.7u, 줄중심 200.1 · 323.2(줄 위 + 63.6, 기존 63 과 0.6 안).
 *   숫자 "34"(255,185,40,35)·"26"(200,305,45,35)의 글자색 #767676(가장 어두운 색 #757575, 제목은 #191919). 전에는 영상 어림값 #666666.
 *   숫자 크기 textfit 30.0 · 29.8, 시작 x 260 · 206 — 앱과 같다.
 */
function TitleWithCount({ title, count }: { title: string; count: number }) {
  return (
    <span className="flex min-w-0 items-baseline whitespace-nowrap">
      <span className="fs-29.5 leading-30 text-ink">{title}</span>
      <span className="ml-9 fs-30 leading-30 text-[#767676]">{count}</span>
    </span>
  )
}

/*
 * 정렬 칩(가나다순 | 친구추가순). screenshots3 #03 에서 잼(칩 세로 가운데 줄 y 107 · 세로줄 x 440, 화소 경계):
 *   - 바깥: 화소 x 378..633(왼쪽 끝 378, 오른쪽 끝 634 → 폭 256), y 78..137(높이 60), 완전 둥근 알약, 바탕 #f7f7f7.
 *     세로 가운데 = 머리줄 글자 줄중심 − 1(전과 같음).
 *   - 선택 칸: 화소 x 386..495(폭 110), y 86..129(높이 44), 흰 바탕. 바깥에서 위·아래·왼쪽 모두 8.
 *   - 안 선택 칸은 바탕이 바깥과 같아 끝이 보이지 않는다. 남은 자리(화소 496..625, 폭 130)에 글자를 가운데 놓으면
 *     잉크 가운데가 #03 과 같다("친구추가순" 잉크 512..610 → 가운데 561, "가나다순" 402..480 → 441).
 *   - 글자 22u 500(textfit 21.8 · 21.9), 줄중심 108.4(#03). 선택 #191919, 안 선택 #595959(#03 가장 어두운 색).
 *   칸 폭을 정해 두고 글자를 가운데 놓는다 — 글꼴 폭이 달라도(우리 "가나다순" 잉크가 2 넓다) 칸 자리는 기준 그대로.
 *   전에는 video1 t010(±3)에서 잰 바깥 378.5..634.5 · 왼쪽 여백 10 이라 선택 칸 왼쪽 끝이 #03 보다 약 3 오른쪽이었다.
 * "친구추가순" 을 누른 장면이 기준에 없다 → 누름 표시만 하고 정렬은 가나다순 그대로.
 */
const SORTS = [
  { key: 'name', label: '가나다순', width: 'w-110' },
  { key: 'added', label: '친구추가순', width: 'flex-1' },
] as const

function SortPill() {
  const selected = 'name'
  return (
    <div className="absolute top-28 right-86 flex h-60 w-256 rounded-full bg-[#f7f7f7] p-8">
      {SORTS.map((sort) => {
        const on = sort.key === selected
        return (
          <Pressable
            key={sort.key}
            shape="rect"
            aria-pressed={on}
            data-testid={`friends-sort-${sort.key}`}
            className={`h-44 ${sort.width} overflow-hidden rounded-full pt-2 text-center fs-22 leading-42 font-medium whitespace-nowrap ${on ? 'bg-white text-ink' : 'text-ink-sub'}`}
          >
            {sort.label}
          </Pressable>
        )
      })}
    </div>
  )
}
