import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Virtuoso, type ContextProp, type ListProps, type VirtuosoHandle } from 'react-virtuoso'
import { getFlag } from '@/app/flags'
import { useUnitPx } from '@/app/unit'
import { u } from '@/lib/u'
import { EDIT_ROW_VAR } from '@/screens/room/edit/editRow'
import { BOTTOM_SPACE, INPUT_AREA_H, LIST_BOTTOM_GAP, SCROLL_DOWN_SHOW_DISTANCE } from '@/screens/room/metrics'
import type { Row } from '@/screens/room/rows'
import { ScrollDownButton, ScrollIndicator } from '@/screens/room/ScrollOverlays'
import type { RoomTheme } from '@/screens/room/theme'
import { useFollowInputArea } from '@/screens/room/useFollowInputArea'
import { usePinToBottom } from '@/screens/room/usePinToBottom'
import { useScrollIndicator } from '@/screens/room/useScrollIndicator'
import { useScrollReadout } from '@/screens/room/useScrollReadout'
import { useScrollToBottom } from '@/screens/room/useScrollToBottom'
import { useUserScrollInput } from '@/screens/room/useUserScrollInput'

/**
 * 목록 맨 끝의 빈 줄: 마지막 메시지가 입력줄에 가리지 않게 하는 여백. 입력줄 영역 판(INPUT_AREA_H) + 마지막 줄 아래 틈(LIST_BOTTOM_GAP)은 이 줄(항목)로,
 * 아래 시스템 여백(--inset-bottom)은 꼬리말(BottomInset)로 나눠 둔다. 항목의 높이가 키보드·제스처 바에 따라 바뀌면
 * Virtuoso 가 화면 밖의 이 줄을 늦게 다시 재고, 위로 움직이는 중이면 "위쪽 항목이 커졌다"고 보고 그만큼 더 굴려 버렸다
 * (키보드를 닫을 때 내용이 28 어긋남 — 검증 2026-12-10). 꼬리말은 늘 그려져 있어 높이가 바로 반영된다.
 */
type EndRow = { type: 'end'; key: 'end' }
type Item = Row | EndRow
const END: EndRow = { type: 'end', key: 'end' }
const END_HEIGHT = u(INPUT_AREA_H + LIST_BOTTOM_GAP)

/**
 * 화면 밖에 미리 그려 두는 범위(u): 위로 한 화면(1600), 아래로 반 화면(800). react-virtuoso 의 increaseViewportBy(px 로 바꿔 넘긴다).
 * 기준에서 잰 값이 아니라 정한 값이다(처음 정할 때 까닭을 적어 두지 않았다). 미리 그린 줄은 화면에 들어오기 전에 높이가 재어지므로,
 * 맨 아래에서 시작해 위로 거슬러 읽는 이 목록은 위쪽을 넓게 두었다. 값을 바꿨을 때의 차이는 재지 않았다(점검 2026-12-10).
 */
const PRERENDER = { top: 1600, bottom: 800 }

/** Virtuoso 가 머리말·꼬리말·줄 담는 요소에 넘겨주는 값 */
type ListContext = {
  /** 목록 위를 덮는 높이(CSS 길이): 상태바 + 상단바 */
  top: string
  /** 줄을 담는 요소가 생기면 알린다(usePinToBottom 이 그 크기 변화를 잰다) */
  onItemList: (el: HTMLDivElement) => void
}

/** 목록 맨 위 여백 = 상태바 + 상단바(상단바가 그 위를 덮는다) */
function TopSpacer({ context }: ContextProp<ListContext>) {
  return <div data-room-top="" style={{ height: context.top }} />
}

/**
 * 목록 맨 아래 = 아래 시스템 여백(제스처 바. 키보드가 오르면 0 · 이모티콘 패널이 열리면 패널 높이 — metrics BOTTOM_SPACE)
 *   + 편집 모드의 입력줄 위 줄(RoomEditRow, 평소에는 변수가 없어 0).
 * 편집 줄의 높이도 바뀌는 값이라 끝 빈 줄(END_HEIGHT)이 아니라 여기에 둔다(위 END 주석의 까닭과 같다).
 */
const BOTTOM_INSET_HEIGHT = `calc(${BOTTOM_SPACE} + var(${EDIT_ROW_VAR}, 0px))`
function BottomInset() {
  return <div data-room-bottom="" style={{ height: BOTTOM_INSET_HEIGHT }} />
}

/**
 * 줄들을 담는 요소(react-virtuoso 의 components.List). 기본(div)과 똑같이 그리고, 그 DOM 요소를 알려 준다.
 * 왜: 끝에 붙이기가 이 요소의 크기 변화를 재는데, 예전처럼 data-testid="virtuoso-item-list" 로 찾으면 라이브러리 안쪽 이름에 기댄다
 * (이름이 바뀌면 오류 없이 끝 붙이기만 조용히 빠진다 — 점검 2026-12-10). components.List 는 형 선언에 있는 공개 방법이다.
 * ref 는 react-virtuoso 가 렌더마다 새 함수를 주므로(dist/index.mjs 의 qe) 그대로 이어 주기만 한다 — 기본 div 일 때와 같은 일이 일어난다.
 */
function ItemList({ context, ref, ...props }: ListProps & ContextProp<ListContext>) {
  return (
    <div
      {...props}
      ref={(el) => {
        if (typeof ref === 'function') ref(el)
        else if (ref) ref.current = el
        if (el) context.onItemList(el)
      }}
    />
  )
}

const COMPONENTS = { Header: TopSpacer, Footer: BottomInset, List: ItemList }

type MessageListProps = {
  rows: Row[]
  renderRow: (row: Row) => ReactNode
  /** 목록 위를 덮는 높이(CSS 길이): 상태바 + 상단바 */
  top: string
  /** 목록 아래를 덮는 높이(CSS 길이): 입력줄 영역 판(INPUT_AREA_H) + 시스템 아래 여백(--inset-bottom). 끝 빈 줄이 같은 합으로 만든다 */
  bottomArea: string
  theme: RoomTheme
}

/**
 * 메시지 목록. react-virtuoso 로 보이는 줄만 그린다(대화가 수천 개여도 가볍게).
 * 하는 일은 훅 하나에 한 가지씩 나눠 두었다(모두 같은 스크롤 요소를 본다).
 * - useUserScrollInput: 스크롤 요소 안의 손가락·휠 입력 시각 → 사용자가 굴린 스크롤인지
 * - useScrollReadout: 맨 아래까지 남은 거리·스크롤 비율·보고 있는 줄의 날짜(한 프레임에 한 번)
 * - useScrollIndicator: 스크롤 막대와 날짜 칩이 보이는 때
 * - usePinToBottom: 들어오면 맨 아래부터, 맨 아래에 있는 동안은 칸 높이가 늦게 바뀌어도 맨 아래에 붙어 있기(2.5)
 * - useFollowInputArea: 키보드가 오르내리면 내용이 입력줄 윗변과 함께 움직이기(명세 1.6)
 * - useScrollToBottom: 맨 아래로 버튼의 이동(잰 시간·곡선). 움직이는 동안(moving) 버튼을 그대로 둔다
 * 새 글이 오면 맨 아래에 있을 때만 따라 내려간다(followOutput). 내가 보낸 글이면 늘 내려간다(아래 effect).
 * 스크롤 요소(Virtuoso 의 바깥 div)에 data-scroll-root 를 단다(캡처 도구가 찾는다).
 */
export function MessageList({ rows, renderRow, top, bottomArea, theme }: MessageListProps) {
  const unit = useUnitPx()
  const virtuoso = useRef<VirtuosoHandle>(null)
  /** 입력줄 영역(bottomArea)과 같은 높이의 보이지 않는 상자. 아래 시스템 여백이 바뀐 것을 잰다 */
  const areaRef = useRef<HTMLDivElement>(null)
  const [scroller, setScroller] = useState<HTMLElement | null>(null)
  const [itemList, setItemList] = useState<HTMLElement | null>(null)
  // react-virtuoso 는 scrollerRef 를 effect 의존성에 넣는다(dist/index.mjs 2487~2492줄). 렌더마다 새 함수를 넘기면 스크롤하는 동안
  // 프레임마다 스크롤 듣개를 떼었다 다시 붙이고 null → 요소로 상태를 두 번 바꿨다(휠 20번에 21번 — 점검 2026-12-10). 그래서 한 번만 만든다
  const onScroller = useCallback((el: HTMLElement | Window | null) => setScroller(el instanceof HTMLElement ? el : null), [])
  const items = useMemo<Item[]>(() => [...rows, END], [rows])
  const context = useMemo<ListContext>(() => ({ top, onItemList: setItemList }), [top])

  // 훅을 부르는 순서 = 스크롤 듣개를 붙이는 순서: 읽기 → 막대 → 끝 붙이기 → 키보드용 위치 기억. 예전 effect 하나에서는 위치 기억이
  // 끝 붙이기보다 먼저였는데, 끝 붙이기가 scrollTop 을 바꾸면 scroll 사건이 다시 와서 기억하는 값은 같다(키보드 흐름 확인 2026-12-10)
  const input = useUserScrollInput(scroller)
  const { readout, requestRead } = useScrollReadout(scroller, rows)
  const indicator = useScrollIndicator(scroller, input.byUser, getFlag('roomScrollIndicator', false))
  const { onTotalHeightChanged } = usePinToBottom(scroller, itemList, virtuoso, input.byUser)
  const { onScroll: wakeIndicator, autoStart, autoEnd } = indicator
  const onAreaMoved = useCallback(() => {
    requestRead()
    wakeIndicator()
  }, [requestRead, wakeIndicator])
  useFollowInputArea(scroller, areaRef, onAreaMoved)
  const { scrollToBottom, moving } = useScrollToBottom(scroller, input, { onStart: autoStart, onArrive: autoEnd })

  // 내가 보낸 글은 어디를 보고 있었든 맨 아래로(followOutput 은 맨 아래에 있을 때만 따라간다)
  const lastRow = rows.at(-1)
  const lastMineKey = lastRow?.type === 'message' && lastRow.side === 'me' ? lastRow.key : undefined
  const seenLastKey = useRef(lastRow?.key)
  useEffect(() => {
    if (lastRow?.key === seenLastKey.current) return
    seenLastKey.current = lastRow?.key
    if (lastMineKey) virtuoso.current?.scrollToIndex({ index: 'LAST', align: 'end', behavior: 'auto' })
  }, [lastRow?.key, lastMineKey])

  return (
    <>
      {/* 목록은 위아래로만 움직인다. 넓은 줄이 생겨도(편집한 내용) 옆으로 밀리지 않게 가로 넘침은 자른다 */}
      <Virtuoso
        ref={virtuoso}
        scrollerRef={onScroller}
        className="absolute inset-0 overflow-x-hidden"
        data-scroll-root=""
        data-testid="room-list"
        data={items}
        context={context}
        components={COMPONENTS}
        computeItemKey={(_, item) => item.key}
        initialTopMostItemIndex={{ index: 'LAST', align: 'end' }}
        followOutput={(atBottom) => (atBottom ? 'auto' : false)}
        totalListHeightChanged={onTotalHeightChanged}
        increaseViewportBy={{ top: PRERENDER.top * unit, bottom: PRERENDER.bottom * unit }}
        itemContent={(_, item) =>
          item.type === 'end' ? <div style={{ height: END_HEIGHT }} /> : renderRow(item)
        }
      />
      <div ref={areaRef} aria-hidden className="pointer-events-none invisible absolute inset-x-0 bottom-0" style={{ height: bottomArea }} />
      {/* 버튼으로 내려가는 동안은 거리와 상관없이 두고, 맨 아래에 닿으면(거리 0) 숨긴다(useScrollToBottom 설명) */}
      <ScrollDownButton
        visible={moving || readout.distance > SCROLL_DOWN_SHOW_DISTANCE}
        onPress={scrollToBottom}
        bottomArea={bottomArea}
        theme={theme}
      />
      <ScrollIndicator
        thumbVisible={indicator.thumb}
        chipVisible={indicator.chip}
        chipAppear={indicator.chipCause}
        progress={readout.progress}
        date={readout.date}
        top={top}
        bottomArea={bottomArea}
      />
    </>
  )
}
