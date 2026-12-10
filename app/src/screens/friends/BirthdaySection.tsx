import { useMemo } from 'react'
import { Avatar } from '@/components/ui/Avatar'
import { Pressable } from '@/components/ui/Pressable'
import { useContent } from '@/data/content'
import type { Friend } from '@/data/types'
import { PickedAvatar } from '@/screens/friends/ContentImage'
import { openBirthdayCheckSheet } from '@/screens/friends/contentSheets'
import { BIRTHDAY_CHECK, FRIENDS_CONTENT_KEY, isAssetSrc, sanitizeBirthdayCheck } from '@/screens/friends/content'
import type { BirthdayEntry } from '@/screens/friends/friendsData'
import { useFriendSheet } from '@/screens/friends/friendSheets'
import { ListRow } from '@/screens/friends/ListRow'
import { SectionHeader } from '@/screens/friends/SectionHeader'

/*
 * "생일인 친구 N" 구역: 생일이 오늘·어제인 친구 줄 N개 + "친구의 생일을 확인해 보세요." 줄.
 * friends.jpg: 머리줄 717.5..804.5, 줄 아바타 top = 821 + 123k, 확인 줄 아바타 1436 (video1 t010 에서 전체가 보임).
 * screenshots3 #01: 같은 자리(머리줄 글자 줄중심 776.0, 확인 줄 그림 위 끝 1436). 첫 줄 "오늘"+케이크, 나머지 "어제"(케이크 없음).
 *
 * 생일 줄(줄 윗변 기준):
 *   - 이름 29.5u 500 #191919, 줄중심 47 / 그 오른쪽에 케이크 그림(32x31): 이름 잉크 끝 + 11, 위 28.5
 *   - "오늘" / "어제" 25u 400 #767676, 줄중심 81.3 (고정 문구. "어제" 줄에는 케이크가 없다 — #01 2~5번째 줄)
 *   - 선물하기 버튼: x 560, 위 34.5, 130x55, 완전 둥근 알약, 바탕 #f5f5f5, 글자 22.5u 600 #424242 가운데
 *     (글자 잉크 584..664 x 856..876 에 맞춰 크기 22.5, 버튼 가운데보다 1 아래)
 * 생일이 오늘·어제인 친구가 없으면 구역을 그리지 않는다(그런 화면은 기준에 없다).
 * 누른 장면이 없다(줄·선물하기·확인 줄) → 눌림 표시만.
 * entries: 오늘 생일인 친구(이름 순) 다음에 어제 생일인 친구(이름 순)(friendsData.ts). 머리줄 숫자와 줄 수가 이 수를 따른다.
 *   "오늘"·"어제"는 앱 시계(useNowPick)를 따르므로 시계를 바꾸거나 날이 바뀌면 이 구역도 바로 바뀐다.
 * 확인 줄 그림: 자산 래스터(흰 바탕이 든 자른 그림)는 자른 그대로, SVG·고른 사진은 친구 아바타 모양(PickedAvatar — 초타원·옅은 선).
 * 편집 모드: 생일 줄 → 친구 시트, 확인 줄 → 화면 내용 시트(friends.birthdayCheck, contentSheets.ts).
 */

/** 이름 옆 케이크 표시(앱의 꾸밈 그림. friends.jpg 234,833,32,31 에서 자름) */
const CAKE_SRC = '/assets/friends/birthday-cake-badge.png'
/** 생일 줄 글자의 오른쪽 끝: 선물하기 버튼(560) 왼쪽에서 20 띄움(정한 값. 긴 이름은 여기서 말줄임) */
const BIRTHDAY_TEXT_RIGHT = 540

export function BirthdaySection({ entries }: { entries: BirthdayEntry[] }) {
  const stored = useContent<unknown>(FRIENDS_CONTENT_KEY.birthdayCheck, BIRTHDAY_CHECK)
  const check = useMemo(() => (stored === BIRTHDAY_CHECK ? BIRTHDAY_CHECK : sanitizeBirthdayCheck(stored)), [stored])
  if (entries.length === 0) return null
  return (
    <section>
      <SectionHeader title="생일인 친구" count={entries.length} toggleTestId="friends-section-toggle-birthday" />
      {entries.map(({ friend, day }, i) => (
        <BirthdayRow key={friend.id} friend={friend} today={day === 'today'} giftTestId={`friends-gift-${i + 1}`} />
      ))}
      <ListRow
        label={check.label}
        testId="friends-birthday-check"
        onEdit={openBirthdayCheckSheet}
        avatar={
          isRasterAsset(check.avatarSrc) ? (
            <img src={check.avatarSrc} alt="" draggable={false} className="block h-91 w-91 max-w-none mix-blend-multiply" />
          ) : (
            <PickedAvatar src={check.avatarSrc} />
          )
        }
        title={<span className="min-w-0 truncate fs-29.5 leading-30 text-ink">{check.text}</span>}
      />
    </section>
  )
}

/** 자른 래스터 자산인지(SVG 자산은 고른 사진처럼 아바타 모양으로 그린다) */
function isRasterAsset(src: string): boolean {
  return isAssetSrc(src) && !src.endsWith('.svg')
}

function BirthdayRow({ friend, today, giftTestId }: { friend: Friend; today: boolean; giftTestId: string }) {
  const openSheet = useFriendSheet()
  const day = today ? '오늘' : '어제'
  return (
    <ListRow
      label={`${friend.name}, ${day} 생일`}
      onEdit={() => openSheet(friend)}
      avatar={<Avatar spec={friend.avatar} size={90} />}
      textRight={BIRTHDAY_TEXT_RIGHT}
      title={
        <>
          <span className="min-w-0 truncate fs-29.5 leading-30 font-medium text-ink">{friend.name}</span>
          {/* 케이크: 줄 가운데(47)보다 3 위로 → 그림 위 끝이 줄 윗변 + 28.5. 오늘 생일 줄에만(#01) */}
          {today && <img src={CAKE_SRC} alt="" draggable={false} className="relative -top-3 ml-10 h-31 w-32 max-w-none shrink-0 mix-blend-multiply" />}
        </>
      }
      subtitle={<span className="fs-25 leading-30 text-[#767676]">{day}</span>}
      trailing={
        <Pressable
          shape="rect"
          data-testid={giftTestId}
          className="absolute top-34.5 left-560 h-55 w-130 overflow-hidden rounded-full bg-[#f5f5f5] pt-2 fs-22.5 leading-53 font-semibold text-[#424242]"
        >
          선물하기
        </Pressable>
      }
    />
  )
}
