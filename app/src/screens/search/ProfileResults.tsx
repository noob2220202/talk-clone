import { Avatar } from '@/components/ui/Avatar'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import type { ProfileResult } from '@/screens/search/content'
import { AVATAR_SIZE, CARD_INNER_RIGHT, CARD_LEFT, ROW_PRESS } from '@/screens/search/metrics'
import { ResultCard } from '@/screens/search/ResultCard'

/*
 * 프로필 카드(명세 1.9절, t093·t094 문서 y 1344..2072): 친구가 아닌 사람. 서버 결과라 고정 내용(content.ts)이다.
 *   첫 줄 위 = 카드 위 + 79(첫 아바타 1440 − 17 − 1344). 아바타 = 줄 위 + 17, x 55
 *   이름: 25.5u 500 #060606, 줄중심 = 줄 위 + 33.5, 시작 160
 *   상태 메시지(있을 때만): 23.5u #6d6f6e, 줄중심 + 74
 *   태그 알약: 높이 32, 줄중심 = 바로 위 글 줄 + 48(t094 1번 줄 알약 1343.5..1375, 줄 위 1277)
 *   줄 아래 = 태그 줄중심 + 34.5 → 줄 높이 156(상태 있음)·116(없음), 기준 네 줄과 같다
 *   알약: 바탕 #f5f5f5(t094 #f4f4f4~#f6f6f6), 글자 19.5u #353535, 안 여백 9·알약 사이 8(t094 1번 줄: 알약 159.5..194.5,
 *         다음 알약 203 부터. 명세의 "약 11 · 약 6" 은 글자 잉크에서 잰 값), 모서리 4(미확정)
 * 누르는 동안 줄 바탕 #eaeaea(t095), 이동 없음. 이름·상태가 길면 한 줄로 자르고 "…".
 */

const TEXT_LEFT = 160 - CARD_LEFT

export function ProfileResults({ items, more, onEdit }: { items: ProfileResult[]; more: boolean; onEdit: () => void }) {
  return (
    <ResultCard title="프로필" infoTestId="search-profiles-info" bodyTop={79} moreTestId={more ? 'search-more-profiles' : undefined} testId="search-card-profiles" onEdit={onEdit}>
      {items.map((p, i) => (
        <ProfileRow key={p.id} profile={p} index={i} />
      ))}
    </ResultCard>
  )
}

function ProfileRow({ profile, index }: { profile: ProfileResult; index: number }) {
  return (
    <div className="relative min-h-116" data-testid={`search-profile-${index}`}>
      <Pressable shape="rect" pressColor={ROW_PRESS} className="absolute inset-0">
        <span className="sr-only">{profile.name}</span>
      </Pressable>
      <span className="pointer-events-none absolute top-17" style={{ left: u(55 - CARD_LEFT) }}>
        <Avatar spec={profile.avatar} size={AVATAR_SIZE} className="block" />
      </span>
      <div className="pointer-events-none relative pt-16.5 pb-18.5" style={{ marginLeft: u(TEXT_LEFT), width: u(CARD_INNER_RIGHT - 160) }}>
        {/* 높이 고정: 이름이 비어도(편집) 아래 줄이 올라오지 않게 */}
        <p className="h-34 truncate fs-25.5 leading-34 font-medium text-[#060606]">{profile.name}</p>
        {profile.statusMessage && (
          // 상태 잉크 가운데 = 줄 위 + 74(t094 0번 1185..1205). 이 글꼴의 잉크는 줄 상자 가운데보다 1.75 위라 상자를 그만큼 내렸다
          <p className="mt-8.5 truncate fs-23.5 leading-33.5 text-[#6d6f6e]">{profile.statusMessage}</p>
        )}
        {profile.tags.length > 0 && (
          // 알약 가운데 = 바로 위 줄 + 48(상태 뒤 121.5 − 74 = 47.5, 이름 뒤 81.5 − 33.5 = 48)
          <div className={`flex gap-8 overflow-hidden ${profile.statusMessage ? 'mt-13' : 'mt-15'}`}>
            {profile.tags.map((tag, i) => (
              <span key={i} className="h-32 shrink-0 r-4 bg-[#f5f5f5] px-9 fs-19.5 leading-32 whitespace-nowrap text-[#353535]">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
