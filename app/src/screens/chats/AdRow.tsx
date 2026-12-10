import { Editable } from '@/components/edit/Editable'
import { Avatar } from '@/components/ui/Avatar'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { openListAdSheet } from '@/screens/chats/adSheets'
import { isCroppedLogo, type ListAd } from '@/screens/chats/content'
import { AVATAR_LEFT, AVATAR_SIZE, AVATAR_TOP, ROW_MIN_H, SUB_TEXT_COLOR, TEXT_LEFT } from '@/screens/chats/metrics'

/*
 * 목록 사이의 광고 줄(명세 1.1.7, video1 t076·t077 — 영상이라 ±2). 줄 윗변 T 기준:
 *   줄 높이 124(t077 에서 광고 그림 위 끝 411 → 다음 줄 그림 위 끝 535), 시각·배지 없음.
 *   광고주 그림: 채팅방 줄과 같은 자리·크기(30, T+16, 90 x 90).
 *   제목: 29u 중간(500) #191919, 잉크 시작 145(이 글꼴은 상자 왼쪽 끝 + 1 에서 시작 → 상자 144), 줄중심 T+43.6
 *   AD 표시: 옅은 회색 원(143, T+69, 지름 31) 안의 "AD" 15u 굵게 #5f5f5f 근처
 *   광고주 이름: 25u 보통 #767676, 잉크 시작 183, 줄중심 T+83.9
 *   "알아보기": 알약 563, T+29, 126 x 64, 바탕 #f6f6f6, 23.25u 중간 #191919 가로 가운데.
 *     바탕은 칩 색이 아니다: 같은 video1 에서 칩은 #f3f3f3(t085), 이 단추는 #f7f7f7~#f9f9f9(t077) — 점검 audit-complete-B, 명세 1.1.7.
 *     글 잉크 y T+50..T+72(가운데 T+61). 이 글꼴은 잉크가 줄 상자 가운데보다 약 2.3 위에 그려지므로 위 여백 4.5 로 2.25 내린다
 *   (제목 줄중심·알약 자리·글 크기는 처음에 T+45.6 · 565,T+32,125x63 · 22u 로 적었다. 광고 그림이 자산과 한 점도 다르지 않은
 *    t076 에서 줄 윗변 T 를 잡고 다시 재니 제목은 2, 알약은 약 3 위였고 글은 23.3u 였다 — t077 도 같은 쪽으로 어긋남)
 * 줄·버튼을 누른 장면이 없다 → 눌림 표시만.
 * 제목·광고주 이름이 길어지면 "알아보기" 앞(CTA_LEFT − 10)에서 "…" 로 자른다(기준에는 긴 예가 없다 — 겹치지 않게만).
 *
 * 편집: 내용은 화면 내용(content 표 'chats.listAd', 기본값 content.ts LIST_AD — ChatList 가 읽어 넘김).
 *   편집 모드에서 줄 어디를 눌러도 목록 광고 줄 시트(adSheets.ts). 광고주 그림은 공용 Avatar 가 'img:<id>' 까지 그린다(빈 글자면 옅은 회색 면).
 */
const CTA_LEFT = 563
const TEXT_END = CTA_LEFT - 10

export function AdRow({ ad }: { ad: ListAd }) {
  return (
    <Editable onEdit={openListAdSheet}>
      <div className="relative" style={{ height: u(ROW_MIN_H) }} data-testid="chats-adrow">
        <Pressable shape="rect" pressColor="#f4f4f4" className="absolute inset-0">
          <span className="sr-only">{`광고: ${ad.title}`}</span>
        </Pressable>
        <span className="pointer-events-none absolute" style={{ left: u(AVATAR_LEFT), top: u(AVATAR_TOP) }}>
          <Avatar spec={{ kind: 'image', src: ad.logo }} size={AVATAR_SIZE} rim={!isCroppedLogo(ad.logo)} className="block" />
        </span>
        <p
          className="pointer-events-none absolute truncate fs-29 leading-39 font-medium text-ink"
          style={{ left: u(TEXT_LEFT + 1), right: u(720 - TEXT_END), top: u(43.6 - 19.5) }}
        >
          {ad.title}
        </p>
        <span
          className="pointer-events-none absolute top-69 flex size-31 items-center justify-center rounded-full bg-[#f3f3f3] fs-15 font-bold text-[#5f5f5f]"
          style={{ left: u(TEXT_LEFT) }}
        >
          AD
        </span>
        <p
          className="pointer-events-none absolute left-182 truncate fs-25 leading-39"
          style={{ right: u(720 - TEXT_END), top: u(83.9 - 19.5), color: SUB_TEXT_COLOR }}
        >
          {ad.advertiser}
        </p>
        <Pressable
          shape="rect"
          className="absolute top-29 h-64 w-126 overflow-hidden rounded-full bg-[#f6f6f6] pt-4.5 fs-23.25 font-medium text-ink"
          style={{ left: u(CTA_LEFT) }}
          data-testid="chats-adrow-cta"
        >
          {ad.action}
        </Pressable>
      </div>
    </Editable>
  )
}
