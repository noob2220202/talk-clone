import { Editable } from "@/components/edit/Editable";
import { Pressable } from "@/components/ui/Pressable";
import { useContent } from "@/data/content";
import { u } from "@/lib/u";
import { formatWon } from "@/screens/shop/format";
import {
  SHOP_PICK_KEY,
  coerceLike,
  type ShopPick,
} from "@/screens/shop/home/content";
import { SHOP_PICK } from "@/screens/shop/home/defaults";
import { SectionTitle } from "@/screens/shop/home/SectionTitle";
import { ShopImage } from "@/screens/shop/home/ShopImage";
import { openPickSheet } from "@/screens/shop/home/shopSheets";

/*
 * 오늘의 PICK(스크린샷3 #23). 제목 줄 가운데 y 512, 카드 563..1211(높이 648), 첫 카드 x 30..495(폭 465), 둘째 510 부터(사이 15), 반지름 29.
 * 첫 카드 = 위 사진(465x427, 톡딜위크 표 포함) + 아래 글자 칸(221). 글자 칸 바탕은 사진 아래쪽 색에서 이어지는 세로 띠
 * (가로로 같은 색, #23 에서 10u 마다 잰 값: #cab49c → #c8ae97 → #c4aa91 → #c0a48c … 90u #aa856a · 109u #a77f65 부터 #a87e65).
 * 글자(카드 위에서, 줄 가운데): 톡딜가 489.9(29.75u 굵게) · 원가 알약 화면 x 197..303 · y 1039..1065(바탕 #fffef8, 글자 19.5u 굵기 600
 *   #624734 취소선, 알약 오른쪽 끝 → 값 잉크 사이 9) · 값 492(38.5u, 잉크 313..461) · 최대혜택가 539(30u 노랑 #fffd03 — 가장 채도 높은 점) ·
 *   값 540(38.25u, 잉크 312..462) · 이름 592.6(22.25u 굵기 500, 잉크 62..435). 흰 글자의 옅은 그림자는 재지 못해 넣지 않았다.
 * 둘째 카드는 PickNextCard(아래) — 사진만 그림, 글자·말풍선·알약은 코드로 그린다.
 */
const PICK_BAND = `linear-gradient(to bottom, #cab49c 0, #c8ae97 ${u(10)}, #c4aa91 ${u(20)}, #c0a48c ${u(30)}, #aa856a ${u(90)}, #a77f65 ${u(109)}, #a87e65 ${u(221)})`;

// 사진을 불러오는 동안(shopPhase=skeleton)에도 PICK 사진은 그대로 보인다: 영상3 f1456~f1461 에서
// 최근 본 상품·찜한 상품·아이콘이 회색이던 때 PICK 두 카드의 사진은 이미 있었다.
export function TodayPick() {
  const stored = useContent<ShopPick | null>(SHOP_PICK_KEY, SHOP_PICK);
  if (!stored) return null;
  // 예전 판(둘째 카드 글자 칸 없음)에서 빠진 칸은 기본값으로
  const pick = coerceLike({ ...SHOP_PICK, ...stored }, SHOP_PICK);
  return (
    <section data-testid="shop-home-pick">
      <SectionTitle title="오늘의 PICK" info />
      <Editable onEdit={openPickSheet} label="오늘의 PICK">
        <div className="mt-29 flex h-648 gap-15 overflow-hidden pl-30">
          <Pressable
            shape="rect"
            aria-label={pick.name}
            className="flex h-648 w-465 shrink-0 flex-col overflow-hidden r-29 text-left"
          >
            {/* Pressable 은 내용을 span 하나로 감싼다 → 글자 자리(absolute)의 기준 상자를 안쪽에 둔다 */}
            <span className="relative block h-648 w-465">
              <ShopImage
                src={pick.image}
                className="h-427 w-465"
                placeholder="bg-[#f7f7f7]"
              />
              <span
                aria-hidden="true"
                className="block h-221 w-465"
                style={{ backgroundImage: PICK_BAND }}
              />
              {pick.label && (
                <span className="absolute top-470 left-30 fs-29.75 leading-40 font-bold text-white">
                  {pick.label}
                </span>
              )}
              {/* 값 줄은 오른쪽부터: 값(잉크 313..461) ← 잉크 사이 9 ← 원가 알약(x 197..303). 알약 폭은 글자에 따라 늘어난다 */}
              <span className="absolute top-467 right-31 flex items-start whitespace-nowrap">
                {pick.original > 0 && (
                  <span className="mt-8.5 flex h-26.5 items-center rounded-full bg-[#fffef8] px-9.5 fs-19.5 font-semibold text-[#624734] line-through">
                    {formatWon(pick.original)}
                  </span>
                )}
                <span className="ml-4.5 fs-38.5 leading-50 font-bold text-white">
                  {formatWon(pick.price)}
                </span>
              </span>
              {pick.maxBenefit > 0 && (
                <>
                  <span className="absolute top-519 left-30 fs-30 leading-40 font-bold text-[#fffd03]">
                    최대혜택가
                  </span>
                  <span className="absolute top-515 right-30 fs-38.25 leading-50 font-bold text-[#fffd03]">
                    {formatWon(pick.maxBenefit)}
                  </span>
                </>
              )}
              <span className="absolute top-577.5 right-31 left-31 truncate fs-22.25 leading-30 font-medium text-white">
                {pick.name}
              </span>
            </span>
          </Pressable>
          <PickNextCard pick={pick} />
        </div>
      </Editable>
    </section>
  );
}

/*
 * 둘째 카드(#23 x 510 부터, 화면 끝 720 에서 잘림). 카드 폭은 첫 카드와 같게 두고 줄(overflow-hidden)이 화면 끝에서 자른다
 * → 글자도 기준처럼 화면 끝에서 잘린다. 그림은 보이는 210 x 648 자리만(pick-2-part.png: #23 에서 자른 뒤 글자·말풍선·알약을
 * 위아래 바탕색으로 메운 사진). 위치는 카드 왼쪽 위(510, 563)에서 잰 값:
 *   알약 x 539.5.. · y 592.5..638(높이 45.5, 끝 반원, 바탕 #fbf8f3). 안의 주문한 사람 사진 3장(왼쪽 545 · 552.5 · 560, 35x36,
 *     반지름 약 10, 뒤 둘은 흐림)은 남의 사진이라 회색 자리. 글자 21.25u 굵기 600 잉크 602.. 줄 가운데 614.5(보이는 건 "3,922개 주문"까지).
 *   말풍선 x 540..645.5 · y 974.75..1015.5(끝 반원, #453830), 꼬리 끝 (569.5, 1022)·밑변 폭 14. "톡딜위크" 21.5u 굵게 #f4de35 잉크 555..632.
 *   이름 26.5u 굵게 흰색 잉크 541.. 줄 가운데 1049.3 · 빨간 알약 x 540..661 · y 1082.75..1125.5(반지름 12, #ec2305) 안 "최대혜택가"
 *   23.25u 굵게(잉크 549..653) · 큰 값 45.25u 굵게(잉크 670.., 가운데 1101.8) · 값 줄 21u 굵기 500(잉크 541.., 가운데 1155.2,
 *   "·" 690..692 뒤 원가에 취소선 y 1155..1156).
 * 흰 글자 둘레의 옅은 어두운 테는 JPEG 번짐과 가려낼 수 없어 넣지 않았다(첫 카드와 같음). 가로로 밀리는지는 기준에 없다(미확인).
 */
function PickNextCard({ pick }: { pick: ShopPick }) {
  return (
    <Pressable
      shape="rect"
      aria-label={pick.nextName || "오늘의 PICK 둘째 상품"}
      data-testid="shop-pick-next"
      className="flex h-648 w-465 shrink-0 flex-col overflow-hidden r-29 text-left"
    >
      <span className="relative block h-648 w-465">
        {/* 사진 위에 흰 이름·값이 얹힌다 → 사진을 지우면 빈 자리 #767676(총괄 결정, ShopImage underWhite) */}
        <ShopImage
          src={pick.nextImage}
          className="h-648 w-210"
          placeholder="bg-[#f7f7f7]"
          underWhite
        />
        {pick.nextBadge && (
          <span className="absolute top-29.5 left-29.5 flex h-45.5 items-center rounded-full bg-[#fbf8f3] pr-20 pl-5.5 whitespace-nowrap">
            <BuyerPhotosPlaceholder />
            <span className="ml-6.75 fs-21.25 font-semibold text-[#2d2d2d]">
              {pick.nextBadge}
            </span>
          </span>
        )}
        {pick.nextTag && (
          <span className="absolute top-411.75 left-30 flex h-40.75 items-center rounded-full bg-[#453830] pr-14.5 pl-15.5 fs-21 font-bold whitespace-nowrap text-[#f4de35]">
            {pick.nextTag}
            <svg
              viewBox="0 0 16 8"
              aria-hidden="true"
              className="absolute top-40.25 left-21.5 h-8 w-16 text-[#453830]"
            >
              <path d="M0 0 H16 L9.4 6.7 Q8 8 6.6 6.7 Z" fill="currentColor" />
            </svg>
          </span>
        )}
        {pick.nextName && (
          <span className="absolute top-468.25 left-30.75 fs-26.5 leading-36 font-bold whitespace-nowrap text-white">
            {pick.nextName}
          </span>
        )}
        {pick.nextMaxBenefit && (
          <span className="absolute top-519.75 left-30 flex h-43 items-center whitespace-nowrap">
            <span className="flex h-43 w-121.25 items-center justify-center r-12 bg-[#ec2305] pt-2 fs-22.75 font-bold text-white">
              최대혜택가
            </span>
            <span className="mb-3 ml-7.75 fs-45.25 leading-50 font-bold text-white">
              {pick.nextMaxBenefit}
            </span>
          </span>
        )}
        <span className="absolute top-578.25 left-30.75 flex fs-21.25 leading-30 font-medium whitespace-nowrap text-white">
          {pick.nextLabel}
          {pick.nextPrice > 0 && formatWon(pick.nextPrice)}
          {pick.nextOriginal && (
            <>
              <span className="ml-4.5">·</span>
              <span className="ml-1.25 line-through">{pick.nextOriginal}</span>
            </>
          )}
        </span>
      </span>
    </Pressable>
  );
}

/** 알약 안 주문한 사람 사진 3장 자리(겹침, 뒤 둘은 흐림). 남의 사진이라 회색으로만 그린다 */
function BuyerPhotosPlaceholder() {
  return (
    <span aria-hidden="true" className="flex shrink-0">
      <span className="h-36 w-35 shrink-0 r-10 bg-[#f1eeea]" />
      <span className="-ml-27.5 h-36 w-35 shrink-0 r-10 bg-[#e9e6e2]" />
      <span className="-ml-27.5 h-36 w-35 shrink-0 r-10 bg-[#dedede]" />
    </span>
  );
}
