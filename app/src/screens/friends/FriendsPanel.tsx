import { memo } from 'react'
import type { Friend } from '@/data/types'
import { AdBanner } from '@/screens/friends/AdBanner'
import { BirthdaySection } from '@/screens/friends/BirthdaySection'
import { FriendListSection } from '@/screens/friends/FriendListSection'
import type { BirthdayEntry, FriendsPanelData } from '@/screens/friends/friendsData'
import { UpdatedProfiles } from '@/screens/friends/UpdatedProfiles'
import type { ViewPhase } from '@/screens/friends/ViewSlider'

/*
 * 친구 보기의 본문(스크롤 한 개 안에 위에서부터 차례로). 구역 사이 구분선·회색 띠는 없다(friends.jpg x 360, 700 세로줄이 모두 흰색).
 * 즐겨찾기 구역은 기준 어디에도 없어 만들지 않았다.
 * data: 친구 탭이 읽어 둔 사람 데이터(friendsData.ts 에 까닭).
 * phase: 지금 보이는지(ViewSlider). 소식을 보는 동안에도 이 본문은 숨긴 채 그려져 있다.
 *   - 색인 막대는 화면에 붙어 있어(본문 바깥에 그린다) 본문과 함께 밀려 가거나 숨지 않으므로, 보일 때('shown')만 그린다.
 *   - 친구 줄 목록(가상화)은 숨긴 동안 그리지 않는다. 같은 스크롤을 쓰므로, 그려 두면 소식을 스크롤할 때마다 안 보이는 줄을 다시 그린다.
 *     다시 보일 때는 맨 위부터라 목록이 화면 밖(첫 친구 줄 y 1891)에 있어 새로 그리는 일이 적다.
 */
export function FriendsPanel({ data, phase, topLoading = false }: { data: FriendsPanelData; phase: ViewPhase; topLoading?: boolean }) {
  return (
    <div className="bg-surface">
      <TopSections updated={data.updated} birthdays={data.birthdays} loading={topLoading} />
      <FriendListSection
        friends={data.friends}
        count={data.count}
        showList={phase !== 'hidden'}
        showIndexBar={phase === 'shown'}
      />
    </div>
  )
}

/**
 * 배너 · 업데이트 프로필 · 생일인 친구. 보기만 바뀔 때(phase)는 다시 그리지 않는다(memo) —
 * 소식 → 친구로 밀려 들어오기 시작하는 첫 프레임을 늦추지 않으려고. 데이터가 바뀌면 배열이 바뀌어 다시 그린다.
 * loading: 검사용 불러오는 중 화면(friendsLoading 'banner', video1 t007) — 배너 그림이 아직 없고 업데이트 프로필 구역도 아직 없다.
 */
const TopSections = memo(function TopSections({ updated, birthdays, loading }: { updated: Friend[]; birthdays: BirthdayEntry[]; loading: boolean }) {
  return (
    <>
      <AdBanner imageHidden={loading} />
      {!loading && <UpdatedProfiles friends={updated} />}
      <BirthdaySection entries={birthdays} />
    </>
  )
})
