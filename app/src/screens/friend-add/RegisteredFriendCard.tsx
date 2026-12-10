import { Editable } from '@/components/edit/Editable'
import { Avatar } from '@/components/ui/Avatar'
import { Pressable } from '@/components/ui/Pressable'
import { useFriend } from '@/data/hooks'
import type { Friend } from '@/data/types'
import { u } from '@/lib/u'
import { openPhoneFriendSheet } from '@/screens/friend-add/friendAddSheets'
import { PressFade } from '@/screens/friend-add/PressFade'

/*
 * "연락처로 추가" 결과: 이미 등록된 친구(S7). 기준: video1 t046(영상이라 ±2), t066 은 아바타 색만 다름.
 *
 * 카드 x 30..690, y 526.5..1057 (660 x 530.5), 바탕 #f7f7f7, 모서리 각짐. 안의 값은 화면 y(괄호 안은 카드 안 y):
 *   - 아바타 151 x 151, 가운데 (360, 657.75) → 위 582.25 (55.75)
 *   - 친구 이름 31u, 줄 가운데 779.5 (253) — 한 줄, 길면 말줄임(…). 기준에는 짧은 이름뿐이라 긴 이름의 처리는 미확인
 *   - "이미 등록된 친구입니다." 25u #4b4b4b, 줄 가운데 818 (291.5)
 *   - "1:1채팅" 노란 버튼 x 286..434, y 861.5..931.5 (148 x 70), 반지름 12, 바탕 accent(#fde500, 기준 #fee601).
 *     글자 26u(textfit 26.1), 줄 가운데 896.5(textfit 896.4) = 버튼 가운데. 누르는 동안의 색은 아래 CHAT_PRESS.
 *   - "휴대폰 연락처에 추가" 22u(textfit 22.0) #5d5d5d, 줄 가운데 987(461.5), 잉크 x 265..455.
 *     밑줄: 가운데 y 999.9, x 264.5..456.5. 두께·색은 아래 UNDERLINE_* 설명.
 *     누른 결과는 기준에 없다 → 눌림만.
 * 친구 이름·사진은 데이터에서 읽는다(useFriend). 처음 그릴 때는 찾기 결과(found)를 그대로 써서 카드가 비어 보이는 순간이 없게 한다.
 * 편집 모드: 친구 이름을 누르면 그 친구 시트(이름·사진·전화번호, 삭제). 지우면 onDeleted(화면이 카드를 걷는다).
 *   사진(Avatar)은 누름을 받을 DOM 요소를 넘기지 않는 부품이라(docs/api/edit.md 3절) 이름 줄만 누르는 자리로 둔다 — 시트에 사진 칸이 있다.
 */
export function RegisteredFriendCard({ found, onChat, onDeleted }: { found: Friend; onChat: () => void; onDeleted: () => void }) {
  const friend = useFriend(found.id) ?? found
  return (
    // 놓이는 상자(머리줄 아래, 화면 y 160)에서 526.5 − 160 = 366.5 아래
    <section className="absolute top-366.5 left-0 h-530.5 w-660 bg-[#f7f7f7]" data-testid="friend-add-result">
      <Avatar spec={friend.avatar} size={151} className="absolute top-55.75 left-254.5" testId="friend-add-result-avatar" />
      <Editable onEdit={() => openPhoneFriendSheet(friend, onDeleted)}>
        <p className="absolute inset-x-30 top-233 truncate text-center fs-31 leading-40 text-ink" data-testid="friend-add-result-name">
          {friend.name}
        </p>
      </Editable>
      <p className="absolute inset-x-0 top-274.5 text-center fs-25 leading-34 text-[#4b4b4b]">이미 등록된 친구입니다.</p>
      {/* overflow-hidden: 눌림 칸(Pressable rect 의 absolute inset-0)을 둥근 모서리(r-12) 안으로 자른다 */}
      <Pressable
        shape="rect"
        pressColor={CHAT_PRESS.color}
        pressInDuration={CHAT_PRESS.inDuration}
        pressOutDuration={CHAT_PRESS.outDuration}
        onClick={onChat}
        data-testid="friend-add-chat"
        className="absolute top-335 left-256 h-70 w-148 overflow-hidden r-12 bg-accent fs-26 leading-34 text-ink"
      >
        1:1채팅
      </Pressable>
      <PressFade
        data-testid="friend-add-add-contact"
        className="absolute top-445.5 left-1/2 -translate-x-1/2 fs-22 leading-30 whitespace-nowrap text-[#5d5d5d] underline"
        style={{
          textUnderlineOffset: u(UNDERLINE_OFFSET),
          textDecorationThickness: u(UNDERLINE_THICKNESS),
          textDecorationColor: UNDERLINE_COLOR,
        }}
      >
        휴대폰 연락처에 추가
      </PressFade>
    </section>
  )
}

/*
 * "1:1채팅" 누르는 동안(video1 67.90~68.35 를 60장/초로 뽑아 버튼 안 (300,875) 색을 잼):
 *   67.933 #fde500 → 67.950 #fde400 → 67.967 #f3db00 → 67.983 #eeda00 → 68.000 #e8d300(다 진해짐, 약 0.05초)
 *   … 68.100 #e8d300 → 68.117 #ecd300 → 68.183 #f3db00 → 68.233 #f6de00 → 68.250 #fae100 → 68.267 #fde500(다 옅어짐, 약 0.167초).
 *   옅어지는 동안(68.142~) 화면이 아래로 밀리기 시작하므로 버튼은 밀리면서 옅어진다(앱도 같다: 빠지는 화면의 움직임은 계속 돈다).
 * 눌림 칸은 버튼 전체를 #e8d300 으로 덮고 글자는 그 위에 그린다(Pressable 은 글자를 눌림 칸 위 층에 둔다).
 * CSS :active 로만 주던 때는 터치에서 색이 바뀌지 않았다(점검 byPkg.friend-add, CDP 터치 흉내) → 손가락 누름(pointer)으로 그린다.
 */
const CHAT_PRESS = { color: '#e8d300', inDuration: 0.05, outDuration: 0.167 }

/** 밑줄 자리: 글꼴의 기준선에서 아래로. 우리 글꼴로 그려 밑줄이 y 1000 한 줄(가운데 1000.5)에 오는 값. 기준의 번진 화소 무게중심은 999.9 */
const UNDERLINE_OFFSET = 5.5
/*
 * 밑줄 두께·색: 기준(t046·t066 의 x 332·418, 글자 사이)은 4줄(998..1001)에 번져 있고 바탕(#f7f7f7)보다 어두운 정도의 합이 109 다.
 * 글자색 #5d5d5d 로는 두께 0.7 에 해당하는데, 화면 1u 가 1화소인 기기(기준 폰·검사 도구)에서 브라우저는 밑줄을 1화소보다 가늘게 그리지 않아
 * 합이 154 로 진해진다. 그래서 두께 1 에 합이 같아지는 색(247 − 109 = 138 → #8a8a8a)으로 그린다.
 */
const UNDERLINE_THICKNESS = 1
const UNDERLINE_COLOR = '#8a8a8a'
