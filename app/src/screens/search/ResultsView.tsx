import { getFlag } from '@/app/flags'
import { EditAddButton } from '@/components/edit/EditAddButton'
import { useSearch } from '@/data/search'
import { u } from '@/lib/u'
import { ChannelResults } from '@/screens/search/ChannelResults'
import { fixedResultsFor } from '@/screens/search/content'
import { FriendResults } from '@/screens/search/FriendResults'
import { MessageResults } from '@/screens/search/MessageResults'
import { CARD_GAP } from '@/screens/search/metrics'
import { ProfileResults } from '@/screens/search/ProfileResults'
import { ReserveResults } from '@/screens/search/ReserveResults'
import { ResultTabs, type ResultSection } from '@/screens/search/ResultTabs'
import { openFixedResultsSheet } from '@/screens/search/resultSheets'
import { RoomResults } from '@/screens/search/RoomResults'
import { ShopResults } from '@/screens/search/ShopResults'
import { useFixedResults } from '@/screens/search/useSearchContent'

/*
 * 검색어가 있을 때: 탭 줄(고정) + 결과 카드들(스크롤). 명세 1.4~1.12절, 2절.
 *   카드 순서: 채팅방 → 친구 → 메시지 → 프로필 → 채널 → 예약 → 쇼핑. 결과가 없는 구역은 카드도 탭도 없다.
 *   첫 카드 위 = 탭 줄 구분선 아래 23(문서 265), 카드 사이 24. 마지막 카드 아래 24(결과 끝은 영상에 없어 정한 값)
 *   채팅방·친구·메시지는 저장소에서 찾고(useSearch), 프로필·채널·예약·쇼핑은 검색어별 고정 내용(content.ts, 편집으로 바꾼 값 우선)이다.
 *   결과가 하나도 없을 때의 모습은 자료가 없다 → 탭 줄("전체"만)과 빈 바탕.
 * 편집 모드: 고정 결과 카드를 누르면 그 카드의 시트, "+"(고정 결과 추가)는 이 검색어의 네 카드를 한 시트에서(resultSheets.ts).
 *   채팅방·친구·메시지 카드는 편집 표시가 없다 — 저장소의 방·친구·메시지를 고치면 저절로 바뀐다.
 *
 * 기준 앱은 글자를 넣은 뒤 결과를 기다리는 단계(SE3, 약 0.9초)와 사진·메시지가 늦게 들어오는 단계(SE4)를 거친다.
 * 이 앱은 저장소가 기기 안에 있어 바로 결과를 보여 준다. 두 단계는 겹쳐 보기용 플래그로만 만든다:
 *   searchPhase = 'waiting' → 탭 줄에 "전체"만, 본문 빈칸(t090)
 *   searchPhase = 'loading' → 채팅방·친구 그림은 기본 그림, 메시지 카드는 도는 원(t091)
 */
type SearchPhase = 'results' | 'waiting' | 'loading'

function searchPhase(): SearchPhase {
  const v = getFlag<string>('searchPhase', 'results')
  return v === 'waiting' || v === 'loading' ? v : 'results'
}

export function ResultsView({ query }: { query: string }) {
  const { rooms, friends, messages, messageRooms } = useSearch(query)
  const fixed = fixedResultsFor(useFixedResults(), query)
  const phase = searchPhase()
  const loading = phase === 'loading'

  const profiles = fixed?.profiles.items ?? []
  const business = fixed?.channels.business ?? []
  const others = fixed?.channels.others ?? []
  const reserve = fixed?.reserve.items ?? []
  const shop = fixed?.shop.items ?? []

  const present: Record<ResultSection, boolean> = {
    rooms: rooms.length > 0,
    friends: friends.length > 0,
    messages: messages.length > 0,
    profiles: profiles.length > 0,
    channels: business.length + others.length > 0,
    reserve: reserve.length > 0,
    shop: shop.length > 0,
  }
  const sections = phase === 'waiting' ? [] : (Object.keys(present) as ResultSection[]).filter((s) => present[s])
  const has = (s: ResultSection) => sections.includes(s)

  return (
    <>
      <ResultTabs sections={sections} />
      <div data-scroll-root className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto" data-testid="search-results">
        {sections.length > 0 && (
          <div className="flex flex-col pt-23" style={{ gap: u(CARD_GAP), paddingBottom: u(CARD_GAP) }}>
            {has('rooms') && <RoomResults rooms={rooms} loading={loading} />}
            {has('friends') && <FriendResults friends={friends} loading={loading} />}
            {has('messages') && <MessageResults messages={messages} rooms={messageRooms} query={query} loading={loading} />}
            {has('profiles') && (
              <ProfileResults items={profiles} more={fixed?.profiles.more ?? false} onEdit={() => openFixedResultsSheet(query, 'profiles')} />
            )}
            {has('channels') && (
              <ChannelResults
                business={business}
                others={others}
                more={fixed?.channels.more ?? false}
                onEdit={() => openFixedResultsSheet(query, 'channels')}
              />
            )}
            {has('reserve') && <ReserveResults items={reserve} more={fixed?.reserve.more ?? false} onEdit={() => openFixedResultsSheet(query, 'reserve')} />}
            {has('shop') && <ShopResults items={shop} more={fixed?.shop.more ?? false} onEdit={() => openFixedResultsSheet(query, 'shop')} />}
          </div>
        )}
      </div>
      <EditAddButton label="이 검색어의 고정 결과 추가" onPress={() => openFixedResultsSheet(query)} testId="edit-add-search-fixed" />
    </>
  )
}
