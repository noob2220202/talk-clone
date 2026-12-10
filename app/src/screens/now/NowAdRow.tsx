import { Editable } from '@/components/edit/Editable'
import { Avatar, SquircleFill } from '@/components/ui/Avatar'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { isBuiltInPicture, type NowAd } from '@/screens/now/content'
import { AVATAR_LEFT, AVATAR_SIZE, AVATAR_TOP, ROW_MIN_H, SUB_INK, TEXT_LEFT, TITLE_INK } from '@/screens/now/metrics'
import { openAdsSheet } from '@/screens/now/sheets'

/*
 * 목록 사이 광고 줄(#22 3번 줄 T=710 · 8번 줄 T=1355 에서 잼). 줄 높이 124, 시각·배지 없음.
 *   - 광고주 그림: 아바타와 같은 자리·크기(30, T+17, 90). #22 에서 자른 로고는 가장자리를 품고 있어 Avatar 의 선을 끈다
 *   - 제목: 29 / 500 #181818, 잉크 시작 145(상자 144), 줄중심 T+44.4(textfit 753.9 · 1399.9 → T+43.9 · T+44.9)
 *   - AD 원: 143..172 × T+69..T+98, #f0f0f0. "AD" 15.5 / 700 #686868 줄중심 T+84.4(textfit 794.4). 이 글꼴은 상자 가운데보다 2 위에 그려져(우리 캡처 792.4) 위 여백 4 로 2 내린다
 *   - 광고주 이름: 25 / 400 #757575, 잉크 시작 182(상자 181), 줄중심 T+84.7(textfit 794.7)
 *   - 단추: 알약 562..689 × T+30..T+93(128 x 64, #f7f7f7 — y 771 가로줄에서 562..689), 글 23 / 600 #424242 가운데, 줄중심 T+62(771.8 · 1416.9)
 * 제목·광고주 이름이 길면 단추 앞 10 에서 "…"(기준에 긴 예가 없다 — 겹치지 않게만).
 * 줄·단추를 누른 장면이 없다 → 눌림 표시만. 편집 모드에서는 줄 어디를 눌러도 광고 줄 시트.
 */
const CTA = { left: 562, top: 30, w: 128, h: 64 }
const TEXT_END = CTA.left - 10

export function NowAdRow({ ad, index }: { ad: NowAd; index: number }) {
  return (
    <Editable onEdit={openAdsSheet}>
      <div className="relative" style={{ height: u(ROW_MIN_H) }} data-testid={`now-row-ad-${index}`}>
        <Pressable shape="rect" pressColor="#f5f5f5" className="absolute inset-0">
          <span className="sr-only">{`광고: ${ad.title}`}</span>
        </Pressable>
        <span className="pointer-events-none absolute" style={{ left: u(AVATAR_LEFT), top: u(AVATAR_TOP) }}>
          <Avatar spec={{ kind: 'image', src: ad.logo }} size={AVATAR_SIZE} rim={!isBuiltInPicture(ad.logo)} className="block" />
        </span>
        <p
          className="pointer-events-none absolute truncate fs-29 leading-39 font-medium"
          style={{ left: u(TEXT_LEFT + 1), right: u(720 - TEXT_END), top: u(44.4 - 19.5), color: TITLE_INK }}
        >
          {ad.title}
        </p>
        <span
          className="pointer-events-none absolute top-69 flex size-30 items-center justify-center rounded-full bg-[#f0f0f0] pt-4 fs-15.5 font-bold text-[#686868]"
          style={{ left: u(TEXT_LEFT) }}
        >
          AD
        </span>
        <p className="pointer-events-none absolute left-181 truncate fs-25 leading-39" style={{ right: u(720 - TEXT_END), top: u(84.7 - 19.5), color: SUB_INK }}>
          {ad.advertiser}
        </p>
        <Pressable
          shape="rect"
          className="absolute overflow-hidden rounded-full bg-[#f7f7f7] fs-23 font-semibold text-[#424242]"
          style={{ left: u(CTA.left), top: u(CTA.top), width: u(CTA.w), height: u(CTA.h) }}
        >
          {ad.action}
        </Pressable>
      </div>
    </Editable>
  )
}

/*
 * 불러오는 중의 광고 줄 자리(플래그 nowAdPlaceholder, 영상 3 f1337~f1340 — ±2).
 * 그림 자리는 아바타와 같은 초타원(30..120 × T+17..T+107. 옛 video1 t110 에서는 원으로 보였으나 새 자료를 따른다),
 * 막대 둘: 143..522.5 × T+32.5..T+55.5, 143..360.5 × T+71..T+93.5. 색 #f0f0f0~#f2f2f2(옅은 빛이 왼쪽에서 오른쪽으로 지나감 — 움직임은 그리지 않는다).
 * 막대 모서리: 끝에서 2 안쪽 줄이 2~4 짧다 → 반지름 약 6(미확인).
 */
const SKELETON = '#f1f1f1'

export function NowSkeletonRow() {
  return (
    <div className="relative" style={{ height: u(ROW_MIN_H) }} data-testid="now-row-skeleton" aria-hidden>
      <span className="absolute" style={{ left: u(AVATAR_LEFT), top: u(AVATAR_TOP) }}>
        <SquircleFill color={SKELETON} size={AVATAR_SIZE} className="block" />
      </span>
      <span className="absolute r-6" style={{ left: u(TEXT_LEFT), top: u(32.5), width: u(379.5), height: u(23), backgroundColor: SKELETON }} />
      <span className="absolute r-6" style={{ left: u(TEXT_LEFT), top: u(71), width: u(217.5), height: u(22.5), backgroundColor: SKELETON }} />
    </div>
  )
}
