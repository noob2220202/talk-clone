import { Fragment, useMemo } from 'react'
import { useContent } from '@/data/content'
import { useRooms } from '@/data/hooks'
import { useNow } from '@/lib/clock'
import { u } from '@/lib/u'
import { AdCard } from '@/screens/chats/AdCard'
import { AdRow } from '@/screens/chats/AdRow'
import { ChatRow } from '@/screens/chats/ChatRow'
import {
  AD_CARDS,
  CHATS_AD_CARD_KEY,
  CHATS_LIST_AD_KEY,
  DEFAULT_AD_CARD,
  LIST_AD,
  sanitizeAdCard,
  sanitizeListAd,
  type AdCardKey,
} from '@/screens/chats/content'
import { LIST_GAP_TOP } from '@/screens/chats/metrics'

/** 칩으로 고르는 목록(주소 /chats?filter=unread, ARCHITECTURE 7절) */
export type ChatFilter = 'all' | 'unread'

/**
 * 불러오는 중 흉내(검사용 플래그 chatsLoading, 평소에는 '').
 *   title: 제목 "채팅" 만 보임(video1 t068) — ChatsTab 이 처리
 *   ad:    광고 자리만 비어 있음(video1 t072)
 *   list:  광고·목록 모두 비어 있음(video1 t080, video2 t000)
 */
export type LoadingState = '' | 'title' | 'ad' | 'list'

/*
 * 채팅 탭 본문: 광고 카드 + 채팅방 줄들(+ 목록 사이 광고 줄).
 *
 * 안읽음 필터는 전체 목록을 걸러서 만든다(useUnreadRooms 를 따로 부르지 않는 이유):
 *   칩을 바꿀 때마다 새 저장소 읽기를 시작하면 결과가 오기 전 한 순간 목록이 비어 보인다.
 *   기준 영상에도 그렇게 비는 순간(video1@80.9~81.1)이 있지만 불러오는 중 화면은 재현하지 않는다(COMMON 4.4).
 *   같은 목록을 거르면 칩을 누른 그 프레임에 바뀐다(video1@86.4 "전체" 로 돌아갈 때와 같음).
 * 방이 하나도 없으면 광고 카드만 그린다. 빈 목록 안내는 기준에 없어 만들지 않는다(ARCHITECTURE 10.1, EDITING 1절 "빈 계정").
 *
 * 광고 카드·목록 광고 줄은 화면 내용이다(content 표 'chats.adCard'·'chats.listAd', 기본값 content.ts — 편집 모드에서 누르면 adSheets.ts).
 *   검사 플래그 chatsAd(a·c·d·k024…k118)를 주면 바꾼 값 대신 그 카드를 그린다(명세 5.2·10.2 의 영상 속 광고들).
 * 줄의 시각("오후 2:03", "어제")은 앱 시계 기준이다: 여기서 useNow() 를 한 번 읽어 줄마다 넘긴다(30초마다, 시계를 바꾸면 바로 다시 그림).
 */
export function ChatList({
  filter,
  ad,
  loading,
  onEnterRoom,
}: {
  filter: ChatFilter
  /** 검사 플래그 chatsAd 로 고른 카드. 없으면 화면 내용(바꾼 값 또는 기본 카드) */
  ad: AdCardKey | undefined
  loading: LoadingState
  /** 방으로 들어가기(줄을 누름, 방 시트의 "들어가기") */
  onEnterRoom: (roomId: string) => void
}) {
  const rooms = useRooms()
  const now = useNow()
  const storedCard = useContent<unknown>(CHATS_AD_CARD_KEY, AD_CARDS[DEFAULT_AD_CARD])
  const card = useMemo(() => (ad ? AD_CARDS[ad] : sanitizeAdCard(storedCard)), [ad, storedCard])
  const storedListAd = useContent<unknown>(CHATS_LIST_AD_KEY, LIST_AD)
  const listAd = useMemo(() => sanitizeListAd(storedListAd), [storedListAd])
  const shown = useMemo(() => (filter === 'unread' ? rooms.filter((r) => r.unreadCount > 0) : rooms), [rooms, filter])
  // 목록 사이 광고 줄: 전체 목록에서만, afterRooms 번째 방 다음에(content.ts). 안읽음에서는 빠진다(video1 t083: 오르조 다음이 바로 카카오뱅크)
  const adAfter = filter === 'all' ? listAd.afterRooms - 1 : -1

  return (
    <>
      <AdCard ad={card} blank={loading === 'ad' || loading === 'list'} />
      {loading !== 'list' && (
        <div style={{ paddingTop: u(LIST_GAP_TOP) }} data-testid="chats-list">
          {shown.map((room, i) => (
            <Fragment key={room.id}>
              <ChatRow room={room} now={now} onEnter={onEnterRoom} />
              {i === adAfter && <AdRow ad={listAd} />}
            </Fragment>
          ))}
        </div>
      )}
    </>
  )
}
