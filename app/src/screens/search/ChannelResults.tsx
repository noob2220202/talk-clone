import { Avatar } from '@/components/ui/Avatar'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import type { ChannelResult } from '@/screens/search/content'
import { ChatBubbleIcon, ChevronRightIcon, CouponIcon, VerifiedIcon } from '@/screens/search/icons'
import { AVATAR_SIZE, CARD_INNER_RIGHT, CARD_LEFT, CARD_W, ROW_PRESS } from '@/screens/search/metrics'
import { ResultCard } from '@/screens/search/ResultCard'

/*
 * 채널 카드(명세 1.10절, t096·t097 문서 y 2097..3049). 서버 결과라 고정 내용(content.ts)이다.
 * 카드 안 x = 화면 x − 24.5. 세로는 줄 위(= 로고 위 − 17)에서 잰 값.
 *   첫 줄 위 = 카드 위 + 73(t096: 카드 위 585.5, 로고 위 676)
 *   이름: 25.5u 500 #111111, 줄중심 = 줄 위 + 42(로고 위 + 25), 잉크 시작 162(글자 상자 160)
 *   인증 표시: 25 x 25, 이름 잉크 끝에서 12.5 뒤(t096 0번 226→239, 1번 250→262) → 글자 상자 끝 + 9.5,
 *             가운데가 이름 줄중심보다 2 아래(0번 703.5 · 1번 900.5, 이름 701 · 899)
 *   둘째 줄 "친구 n만 | 상담": 23.5u #747273, 줄중심 + 81. 구분선 1 x 18 #f0f0f0, 앞 글자 끝 + 14, 뒤 글자는 + 15
 *   셋째 줄(주소, 있을 때만): 같은 글자, 줄중심 + 113
 *   줄 높이 = 116, 셋째 줄이 있으면 142(글 아래 + 13)
 *   채팅 버튼: 지름 60 #efefef, 가운데 (570, 줄 위 + 59.5). 안에 말풍선
 *   채널 추가 버튼: 그림 btn-channel-add.png(63 x 64, 노란 원 + "Ch+"), 왼쪽 위 (605, 줄 위 + 28)
 *   쿠폰 띠(쿠폰이 있는 채널의 줄 바로 아래): 160..664 x 줄 아래 + 2, 높이 63, 모서리 12. 띠 아래 17 뒤에 다음 줄
 *     바탕 #f6fbfe: 띠가 보이는 프레임 여섯 장(t095, @95.5, @96.2, @96.8, @97.2, @97.4) 모두 #f5fbfd~#f6fbff.
 *     t096(= @97.0)에서만 #dee2e5~#e0e4e7 이고 @97.2 에 다시 옅어진다 → 끌기를 시작한 손가락이 띠 위에 닿은 눌림으로 본다.
 *     그래서 눌림 색을 #dfe3e6 으로 두었다(명세의 #e0e4e7 은 이 눌린 프레임에서 잰 값).
 *     쿠폰 아이콘 184..213, 테두리 #467faf(미확정: 가는 선이 영상에서 흐려 진한 화소가 #4b6b85~#6790c0 로 흩어진다.
 *     그 가운데쯤의 파랑), 글자 시작 226, 24u #1a1a1a, 줄중심 = 띠 위 + 31.5(t096 잉크 797..819, 띠 777..840)
 *   "비즈니스 채널 전체 >": 비즈니스 채널 뒤. 22u #4f4f4f, 꺾쇠 오른쪽 끝 663, 줄중심 = 앞 줄 아래 + 31.5(문서 2515.5)
 *     그 아래 구분선(앞 줄 아래 + 69, x 54.5..666.5, t096 y 1042..1043 의 #ececec·#f1f1f1 → 1u #dedede 로 합침),
 *     다음 줄은 앞 줄 아래 + 85 에서 시작(문서 2569). 구분선은 명세에 없던 것(t096 에서 찾음)
 * 줄·버튼·쿠폰·링크를 누르면 어디로 가는지는 자료가 없다 → 눌림 표시만.
 */

const TEXT_LEFT = 160 - CARD_LEFT
/** 글자 줄 오른쪽 한계: 채팅 버튼(540) 앞 10 */
const TEXT_RIGHT = 530 - CARD_LEFT

export function ChannelResults({ business, others, more, onEdit }: { business: ChannelResult[]; others: ChannelResult[]; more: boolean; onEdit: () => void }) {
  return (
    <ResultCard title="채널" bodyTop={73} moreTestId={more ? 'search-more-channels' : undefined} testId="search-card-channels" onEdit={onEdit}>
      {business.map((c, i) => (
        <ChannelRow key={c.id} channel={c} index={i} />
      ))}
      {business.length > 0 && <BusinessAllLink divider={others.length > 0} />}
      {others.map((c, i) => (
        <ChannelRow key={c.id} channel={c} index={business.length + i} />
      ))}
    </ResultCard>
  )
}

function ChannelRow({ channel, index }: { channel: ChannelResult; index: number }) {
  return (
    <>
      <div className="relative min-h-116" data-testid={`search-channel-${index}`}>
        <Pressable shape="rect" pressColor={ROW_PRESS} className="absolute inset-0">
          <span className="sr-only">{channel.name}</span>
        </Pressable>
        <span className="pointer-events-none absolute top-17" style={{ left: u(54 - CARD_LEFT) }}>
          <Avatar spec={channel.logo} size={AVATAR_SIZE} className="block" />
        </span>
        <div className="pointer-events-none relative pt-25 pb-13" style={{ marginLeft: u(TEXT_LEFT), width: u(TEXT_RIGHT - TEXT_LEFT) }}>
          <p className="flex h-34 items-center">
            <span className="min-w-0 truncate fs-25.5 leading-34 font-medium text-[#111111]">{channel.name}</span>
            {channel.verified && (
              <span className="ml-9.5 shrink-0" style={{ marginTop: u(4) }}>
                <VerifiedIcon />
              </span>
            )}
          </p>
          {/* 친구 수 글이 길어지면(편집) 버튼 밑으로 들어가지 않게 그 글만 말줄임 */}
          <p className="mt-6 flex items-center fs-23.5 leading-32 whitespace-nowrap text-[#747273]">
            <span className="min-w-0 truncate">친구 {channel.friendsLabel}</span>
            {channel.consult && (
              <>
                <span aria-hidden className="h-18 w-1 shrink-0 bg-[#f0f0f0]" style={{ marginLeft: u(13), marginRight: u(14) }} />
                <span className="shrink-0">상담</span>
              </>
            )}
          </p>
          {channel.address && <p className="truncate fs-23.5 leading-32 text-[#747273]">{channel.address}</p>}
        </div>
        <Pressable
          shape="circle"
          circleSize={60}
          aria-label="채팅"
          data-testid={`search-channel-chat-${index}`}
          className="absolute flex size-60 items-center justify-center rounded-full bg-[#efefef]"
          style={{ left: u(540 - CARD_LEFT), top: u(29.5) }}
        >
          <ChatBubbleIcon />
        </Pressable>
        <Pressable
          shape="circle"
          circleSize={62}
          aria-label="채널 추가"
          data-testid={`search-channel-add-${index}`}
          className="absolute h-64 w-63"
          style={{ left: u(605 - CARD_LEFT), top: u(28) }}
        >
          <img src="/assets/search/btn-channel-add.png" alt="" draggable={false} className="block h-64 w-63 max-w-none" />
        </Pressable>
      </div>
      {channel.coupon && <CouponStrip label={channel.coupon} testId={`search-channel-coupon-${index}`} />}
    </>
  )
}

function CouponStrip({ label, testId }: { label: string; testId: string }) {
  return (
    <div className="pt-2 pb-17">
      <Pressable
        shape="rect"
        pressColor="#dfe3e6"
        data-testid={testId}
        className="flex h-63 items-center overflow-hidden r-12 bg-[#f6fbfe] text-left"
        style={{ marginLeft: u(160 - CARD_LEFT), width: u(504) }}
      >
        {/* 글이 길면(편집) 띠 오른쪽 끝 24 앞에서 말줄임. 24 는 기준에 없는 경우라 아이콘 앞 여백과 같게 정한 값 */}
        <span className="flex min-w-0 items-center pr-24">
          <span className="shrink-0 text-[#467faf]" style={{ marginLeft: u(184 - 160) }}>
            <CouponIcon />
          </span>
          <span className="min-w-0 truncate fs-24 leading-34 text-[#1a1a1a]" style={{ marginLeft: u(226 - 213 - 1) }}>
            {label}
          </span>
        </span>
      </Pressable>
    </div>
  )
}

function BusinessAllLink({ divider }: { divider: boolean }) {
  return (
    <div className="relative h-85">
      <Pressable
        shape="rect"
        data-testid="search-channel-business-all"
        className="absolute flex h-40 items-center fs-22 text-[#4f4f4f]"
        // 꺾쇠 상자 오른쪽 끝 664(잉크 끝 663) → 카드 오른쪽 끝(696.5)에서 32.5
        style={{ top: u(31.5 - 20), right: u(CARD_LEFT + CARD_W - 664) }}
      >
        <span className="inline-flex items-center gap-10">
          비즈니스 채널 전체
          <ChevronRightIcon />
        </span>
      </Pressable>
      {divider && <span aria-hidden className="absolute top-69 h-1 bg-[#dedede]" style={{ left: u(54.5 - CARD_LEFT), width: u(CARD_INNER_RIGHT - 54.5) }} />}
    </div>
  )
}
