import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { PAGE_BG, TAB_ROW_H } from '@/screens/search/metrics'

/*
 * 결과 탭 줄(명세 1.4절, t093): 화면 y 145..241, 바탕 = 화면 바탕, 아래 구분선 1u #e4e4e4(241). 스크롤해도 고정.
 *   글자 25u, 줄중심 197.5(줄 위 + 52.5). 선택 "전체" 700 #111111, 나머지 400 #464646
 *   "전체" 잉크 47..90, 밑줄 30..107(#131313) → 탭 한 칸 = 글자 + 양옆 16.5, 밑줄은 칸 폭 전체.
 *   밑줄 세로: t093 x 68 의 진하기를 더하면 236.3..240.6(굵기 4.3) → 굵기 4, 칸 아래 끝에서 0.5 위
 *   글자 잉크 사이 56~58(89→146, 213→269, 312→369, 433→490, 555→613) → 칸 사이 20(= 57 − 16.5 × 2 − 글자 옆 여백 약 4)
 *   줄 왼쪽 여백 30. 탭이 화면보다 길면 오른쪽 끝에서 잘린다(t093 7번째 탭은 첫 획만 보임). 가로로 밀어 볼 수 있게 두었다(영상에 없음)
 * 탭은 "전체" + 결과가 있는 구역. 7번째 탭 이름은 영상에서 첫 획(둥근 ㅇ)만 보였다 → 구역 순서(채널 다음 예약)로 "예약"이라 본다(추정).
 * 탭을 눌렀을 때의 화면은 자료가 없다(명세 7절) → 선택은 늘 "전체", 누르면 눌림 표시만.
 * 결과 대기(SE3, t090)에는 "전체"만 있다.
 */

export type ResultSection = 'rooms' | 'friends' | 'messages' | 'profiles' | 'channels' | 'reserve' | 'shop'

const SECTION_LABEL: Record<ResultSection, string> = {
  rooms: '채팅방',
  friends: '친구',
  messages: '메시지',
  profiles: '프로필',
  channels: '채널',
  reserve: '예약',
  shop: '쇼핑',
}

export function ResultTabs({ sections }: { sections: ResultSection[] }) {
  return (
    <div className="shrink-0" style={{ backgroundColor: PAGE_BG }}>
      <nav aria-label="검색 결과 구역" className="flex gap-20 overflow-x-auto pl-30" style={{ height: u(TAB_ROW_H) }}>
        <Tab label="전체" selected testId="search-tab-all" />
        {sections.map((s) => (
          <Tab key={s} label={SECTION_LABEL[s]} selected={false} testId={`search-tab-${s}`} />
        ))}
      </nav>
      <div aria-hidden className="h-1 bg-[#e4e4e4]" />
    </div>
  )
}

function Tab({ label, selected, testId }: { label: string; selected: boolean; testId: string }) {
  return (
    <div className="relative shrink-0">
      <Pressable
        shape="rect"
        aria-current={selected ? 'true' : undefined}
        data-testid={testId}
        className={`px-16.5 pt-34.5 pb-25.5 fs-25 leading-36 whitespace-nowrap ${selected ? 'font-bold text-[#111111]' : 'text-[#464646]'}`}
        style={{ height: u(TAB_ROW_H) }}
      >
        {label}
      </Pressable>
      {selected && <span aria-hidden className="pointer-events-none absolute right-0 bottom-0.5 left-0 h-4 bg-[#131313]" />}
    </div>
  )
}
