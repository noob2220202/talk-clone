import { useMemo } from 'react'
import { Editable } from '@/components/edit/Editable'
import { Avatar } from '@/components/ui/Avatar'
import { Pressable } from '@/components/ui/Pressable'
import { useContent } from '@/data/content'
import type { Friend } from '@/data/types'
import { PickedAvatar } from '@/screens/friends/ContentImage'
import { openUpdateAdSheet } from '@/screens/friends/contentSheets'
import { FRIENDS_CONTENT_KEY, isAssetSrc, sanitizeUpdateAd, UPDATE_AD, type UpdateAdContent } from '@/screens/friends/content'
import { useFriendSheet } from '@/screens/friends/friendSheets'
import { SectionHeader } from '@/screens/friends/SectionHeader'

/*
 * "업데이트 프로필 N" 구역: 프로필을 바꾼 친구들의 가로 목록(friends.jpg y 449..717.5).
 *
 * 세로(화면 y): 배너 아래 끝 449 → 5.5 띄우고(배너의 아래 여백, AdBanner) 머리줄 87(글자 줄중심 513.5) → 가로 목록 541.5..717.5(176).
 *   칸 안: 아바타 90 이 위에서 17.5(화면 559), 이름 줄중심이 위에서 137.5(화면 679), 23u 500, 가운데 정렬.
 * 가로: 첫 칸 왼쪽 x 11. 잰 아바타 왼쪽 끝 x = 31, 160, (광고 그림 299), 447, 576, 705 (friends.jpg y 604 가로줄).
 *   - 친구 칸은 폭 129, 아바타는 칸 왼쪽에서 19.5. 이름은 칸 안 118(좌우 5.5씩) 안에서 한 줄 말줄임 — 5번째 칸 이름이 잉크 99 폭에서 "…" 로 잘려 있다.
 *   - 광고 칸만 넓다: 158.5 (= 4번째 칸 아바타 447 − 19.5 − 광고 칸 왼쪽 269). 광고 그림은 칸 왼쪽에서 30(화면 299).
 *     이름 "메리츠화재 보…" 는 칸 가운데(348.25, 잰 잉크 가운데 348.5). 한 글자짜리 말줄임표(…)로 잘린 모양이다
 *     (textfit: "…" 로 맞추면 23u·500 이 맞고 "..." 로는 맞지 않음).
 *     우리 글꼴은 같은 글자가 2~3% 넓어서 146 에서는 "보" 가 잘린다 → 광고 이름 최대 폭만 150 으로 둔다.
 *   이 규칙들은 잰 위치에 맞춘 가설이다(예시가 한 화면뿐). docs/spec/friends.md 2절.
 * 칸마다 아바타 오른쪽 위에 빨간 점(8x8, 아바타 오른쪽 끝 −6..+2, 위 −2). 광고 칸은 그림에 점이 들어 있다.
 * 목록이 화면보다 길면 가로로 민다(6번째 칸이 x 705 에서 잘려 보임. 미는 장면은 영상에 없다).
 * 누른 장면이 없다 → 눌림 표시만. 업데이트한 친구가 없으면 구역을 그리지 않는다.
 * friends: 프로필을 바꾼 친구, 최근 순(데이터 층의 useUpdatedFriends). 머리줄 숫자는 이 수다(광고 칸은 세지 않는다).
 * 편집 모드: 친구 칸 → 친구 시트("업데이트 프로필에 보이기"를 끄면 이 줄에서 빠진다), 광고 칸 → 화면 내용 시트(friends.updateAd).
 * 광고 칸 내용은 useContent 로 읽는다. null 로 바꿔 두면 광고 칸이 없다.
 */
export function UpdatedProfiles({ friends }: { friends: Friend[] }) {
  const stored = useContent<unknown>(FRIENDS_CONTENT_KEY.updateAd, UPDATE_AD)
  const ad = useMemo(() => (stored === UPDATE_AD ? UPDATE_AD : sanitizeUpdateAd(stored)), [stored])
  if (friends.length === 0) return null

  const items: ({ kind: 'friend'; friend: Friend } | { kind: 'ad'; ad: UpdateAdContent })[] = friends.map((friend) => ({ kind: 'friend', friend }))
  if (ad) items.splice(Math.min(ad.position, items.length), 0, { kind: 'ad', ad })

  return (
    <section>
      <SectionHeader title="업데이트 프로필" count={friends.length} toggleTestId="friends-section-toggle-update" />
      <ul className="flex h-176 overflow-x-auto pl-11">
        {items.map((item) => (item.kind === 'ad' ? <AdItem key="ad" ad={item.ad} /> : <FriendItem key={item.friend.id} friend={item.friend} />))}
      </ul>
    </section>
  )
}

function FriendItem({ friend }: { friend: Friend }) {
  const openSheet = useFriendSheet()
  return (
    <Editable onEdit={() => openSheet(friend)}>
      <li className="relative h-176 w-129 shrink-0">
        <Pressable shape="rect" className="absolute inset-0" data-testid={`friends-update-${friend.id}`}>
          <span className="sr-only">{friend.name}</span>
        </Pressable>
        <div className="pointer-events-none absolute top-17.5 left-19.5 size-90">
          <Avatar spec={friend.avatar} size={90} />
          <span className="absolute -top-2 -right-2 size-8 rounded-full bg-badge" />
        </div>
        <p className="pointer-events-none absolute inset-x-5.5 top-122.5 truncate text-center fs-23 leading-30 font-medium text-ink">
          {friend.name}
        </p>
      </li>
    </Editable>
  )
}

/**
 * 광고 칸(폭 158.5): 그림(아바타 + "AD" 원 + 빨간 점) 97x97 이 위에서 11.5(화면 553), 왼쪽에서 30(화면 299).
 * 그림은 자른 그대로의 화소 자리에 놓아야 흐려지지 않으므로 가운데 맞춤(0.75 어긋남) 대신 왼쪽에서 잰 값으로 둔다.
 * 광고 이름만 친구 이름보다 1 위(검증 때 잼: 잉크 667..687, 친구 이름들은 668..688~690. textfit 줄중심 677.9).
 * 편집에서 고른 사진은 친구 칸과 같은 90 아바타 모양으로 칸 가운데(왼쪽 34.25), 친구 아바타 높이(위 17.5)에 그린다(정한 자리).
 */
function AdItem({ ad }: { ad: UpdateAdContent }) {
  return (
    <Editable onEdit={openUpdateAdSheet}>
      <li className="relative h-176 w-158.5 shrink-0">
        <Pressable shape="rect" className="absolute inset-0" data-testid="friends-update-ad">
          <span className="sr-only">{ad.name}</span>
        </Pressable>
        {isAssetSrc(ad.src) ? (
          <img
            src={ad.src}
            alt=""
            draggable={false}
            className="pointer-events-none absolute top-11.5 left-30 size-97 max-w-none mix-blend-multiply"
          />
        ) : (
          <div className="pointer-events-none absolute top-17.5 left-34.25 size-90">
            <PickedAvatar src={ad.src} />
          </div>
        )}
        <p className="pointer-events-none absolute top-121.5 left-1/2 max-w-150 -translate-x-1/2 truncate fs-23 leading-30 font-medium text-ink">
          {ad.name}
        </p>
      </li>
    </Editable>
  )
}
