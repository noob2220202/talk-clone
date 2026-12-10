import { useState } from "react";
import { Editable } from "@/components/edit/Editable";
import { Pressable } from "@/components/ui/Pressable";
import { useContent } from "@/data/content";
import { now, useNow } from "@/lib/clock";
import { formatWon } from "@/screens/shop/format";
import { MAX_BENEFIT_TEXT, TALKDEAL_TEXT } from "@/screens/shop/home/colors";
import {
  SHOP_BRAND_KEY,
  sanitizeBrand,
  type ShopBrand,
  type ShopBrandItem,
} from "@/screens/shop/home/content";
import { SHOP_BRAND } from "@/screens/shop/home/defaults";
import { ShopImage } from "@/screens/shop/home/ShopImage";
import { openBrandSheet } from "@/screens/shop/home/shopSheets";
import { DownloadIcon, HeartOutlineIcon, InfoIcon } from "@/screens/shop/icons";

/*
 * Today's Brand(영상3 k041 f1672 · k042 f1721 · 맨 위로 올라올 때 f2630 에서만 봄 — 스크린샷3 #24 에는 이 구역이 없다. 480p 라 값은 ±2).
 *   제목 "Today’s Brand"(따옴표는 둥근 ’ — f1672 확대에서 위가 굵고 왼쪽 아래로 가늘어짐) 34u 굵기 600 #191919:
 *     f1672 잉크 x 30..239 · y 717..750, 줄 가운데 730.6(textfit 33.9~34.0). ⓘ 잉크 247..271(글자 끝 + 8).
 *     굵기는 같은 영상의 "나를 위한 추천 딜"(스크린샷에서 600) · "PICK" 과 진하기를 견주어 같은 굵기로 본다.
 *   쿠폰 띠: 제목 줄 가운데 + 44.25 에서 시작, 높이 89.75, 반지름 22, 바탕 #181818
 *     (f1672 x 30.5..690 · y 774.9..864.7, 모서리 곡선을 반지름 22 원에 맞춤. f2630 807.8..897.7 로 같음).
 *     "선착순 1,000 원 할인 쿠폰" 24.25u 굵게 흰색(잉크 x 58..321, 줄 가운데 817.2 — 우리 캡처 58..321) + 남은 시간 #f3ec35(잉크 330..423, 앞 글자 끝 + 9)
 *     + 오른쪽 내려받기 표(잉크 637..660 × 806..832).
 *     남은 시간은 1초에 1씩 준다(63.0초 18:06:08 → 71.2초 18:06:01 → 92.4초 18:05:39). 끝나는 시각은 모른다 → 탭을 연 때부터 센다.
 *   브랜드 칩: 띠 아래 + 18.25, 바깥 높이 86.75(테두리 1.5 의 가운데 883.6 · 968.9 — f2630 916.4 · 1001.9 도 같음), 끝이 반원.
 *     고른 칩 테두리는 진한 회색, 다른 칩은 아주 옅은 회색(f1672 x 500 에서 #efeef2 정도로만 보임).
 *     로고 원 지름 64(칩 1 잉크 x 40.8..104.5 · y 894.9..959.9, 칩 2 x 311..375), 칩 왼쪽 + 10.
 *     이름 22.75u 굵기 600("정관장" 잉크 x 113, 줄 가운데 912.4) · "라이브 혜택 진행중" 19u 굵기 600 #e6392a(줄 가운데 941.6, 잉크 끝 261).
 *     칩 폭은 글자 폭을 따른다: 로고 앞 10 · 로고 64 · 사이 8.5 · 글자 · 뒤 28.5(칩 1 바깥 30.2..289.5). 칩 사이 12.5(칩 2 왼쪽 302).
 *   상품 카드 폭 240(사이 15), 칩 아래 + 18.5(그림 윗변 988). 그림 240x240, 반지름 30(f1672 위 모서리에 맞추면 32 · 아래 28 → 가운데).
 *     그림 오른쪽 아래 흰 원 지름 60(가운데가 그림 오른쪽·아래에서 45.3 안쪽 — f1672 (225, 1183)) 안 빈 하트(잉크 31x27).
 *   그림 아래: (분홍 띠 "한달 내 최저가") · 이름 22u 두 줄(줄 간격 28.5) · 원가 19.5u 취소선 · 톡딜가+값 25u · 브랜드특가 22u 굵게 빨강 · 무료배송 꼬리표.
 *     f1721 잉크 가운데(그림 아래 B 에서): 띠 없음 — 이름 B+25.5 · +56 · 원가 +88.5 · 톡딜가 +119 · 브랜드특가 +150 · 무료배송 +187,
 *     띠 있음 — 띠 B+27 · 이름 +72.5 · +103 · 원가 +136 · 톡딜가 +166 · 브랜드특가 +197 · 무료배송 +234.
 * 사진·로고는 영상에서만 보여 회색 자리다(편집으로 넣기). 일부 글자색은 480p 라 미확정
 *   (검은 글자는 스크린샷3 의 같은 종류 글자에서 잰 #191919 로 맞춤).
 * 칩·카드·하트·내려받기를 누른 장면은 기준에 없다 → 눌림 표시만.
 */
export function TodayBrand({ skeleton }: { skeleton: boolean }) {
  const stored = useContent<ShopBrand | null>(SHOP_BRAND_KEY, SHOP_BRAND);
  if (!stored) return null;
  const brand = sanitizeBrand(stored);
  return (
    <section data-testid="shop-home-brand">
      <h2 className="flex h-44 items-center pt-3 pr-29.5 pl-30.5 fs-34 leading-44 font-semibold text-ink">
        Today’s Brand
        <InfoIcon className="ml-4.5 size-26 shrink-0 text-[#8b8b8b]" />
      </h2>
      <Editable onEdit={openBrandSheet} label="Today's Brand">
        <div>
          <CouponBand text={brand.coupon} seconds={brand.countdown} />
          <div className="mt-18.25 flex h-86.75 gap-12.5 overflow-hidden pl-30">
            <BrandChip name={brand.brand1} note={brand.brand1Note} selected />
            {brand.brand2 && (
              <BrandChip
                name={brand.brand2}
                note={brand.brand2Note}
                selected={false}
              />
            )}
          </div>
          <div className="mt-18.5 flex gap-15 overflow-hidden pl-30">
            {brand.items.map((item) => (
              <BrandCard key={item.id} item={item} skeleton={skeleton} />
            ))}
          </div>
        </div>
      </Editable>
      {/* 구역 끝 구분 띠(f1721 y 714.5..722.5, #f8f8f8): 가장 긴 카드 끝 + 53. 띠 아래 → 추천 딜 제목 줄 가운데 65.4
          (추천 딜 쪽 위 여백 45.5 는 띠가 없는 #24 와 같이 쓰므로 여기서 2 를 당긴다) */}
      <div aria-hidden="true" className="mt-53 -mb-2 h-8 bg-[#f8f8f8]" />
    </section>
  );
}

function CouponBand({ text, seconds }: { text: string; seconds: number }) {
  const [openedAt] = useState(now);
  const current = useNow(1000);
  const left = Math.max(0, seconds - Math.floor((current - openedAt) / 1000));
  const hms = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  return (
    <div
      data-testid="shop-brand-coupon"
      className="mx-30 mt-22.25 flex h-89.75 items-center r-22 bg-[#181818] pr-28 pl-28 fs-24.25 font-bold text-white"
    >
      <span>{text}</span>
      <span
        data-testid="shop-brand-countdown"
        className="ml-5.5 text-[#f3ec35] tabular-nums"
      >
        {hms}
      </span>
      <DownloadIcon className="ml-auto h-28 w-26 shrink-0 text-white" />
    </div>
  );
}

function BrandChip({
  name,
  note,
  selected,
}: {
  name: string;
  note: string;
  selected: boolean;
}) {
  return (
    <Pressable
      shape="rect"
      aria-label={name}
      className={`flex h-86.75 shrink-0 items-center rounded-full bw-1.5 pr-27 pl-8.5 text-left ${selected ? "border-[#333333]" : "border-[#ececec]"}`}
    >
      <span className="flex items-center">
        <ShopImage
          src=""
          className="size-64 shrink-0 rounded-full"
          placeholder="bg-[#e9e9e9]"
        />
        <span className="ml-8.5 flex flex-col">
          <span className="block h-29 fs-22.75 leading-29 font-semibold whitespace-nowrap text-ink">
            {name}
          </span>
          <span className="block h-29 fs-19 leading-29 font-semibold whitespace-nowrap text-[#e6392a]">
            {note}
          </span>
        </span>
      </span>
    </Pressable>
  );
}

// Pressable 은 내용을 span 하나로 감싼다 → 줄마다 block/flex 를 붙여야 높이·위 여백이 먹는다(글자만 있는 span 도 block)
function BrandCard({
  item,
  skeleton,
}: {
  item: ShopBrandItem;
  skeleton: boolean;
}) {
  return (
    <Pressable
      shape="rect"
      aria-label={item.name}
      data-testid={`shop-brand-${item.id}`}
      className="flex w-240 shrink-0 flex-col text-left"
    >
      <span className="relative block size-240 overflow-hidden r-30">
        <ShopImage
          src={item.image}
          skeleton={skeleton}
          className="size-240"
          placeholder="bg-[#f7f7f7]"
        />
        <span className="absolute right-15.25 bottom-15.25 flex size-60 items-center justify-center rounded-full bg-white text-ink">
          <HeartOutlineIcon className="h-29 w-32" />
        </span>
      </span>
      {item.tag && (
        <span className="mt-11 flex h-33 items-center justify-center r-17 bg-[#ffe9ea] fs-21 font-bold text-[#e4322b]">
          {item.tag}
        </span>
      )}
      <span
        className={`${item.tag ? "mt-15.25" : "mt-12.25"} line-clamp-2 fs-22 leading-28.5 text-[#222222]`}
      >
        {item.name}
      </span>
      {item.original > 0 && (
        <span className="mt-2.25 block h-32 fs-19.5 leading-32 text-[#999999] line-through">
          {formatWon(item.original)}
        </span>
      )}
      <span className="mt-3.5 flex h-23.5 items-center leading-23.5 whitespace-nowrap">
        <span className={`fs-22 font-bold ${TALKDEAL_TEXT}`}>톡딜가</span>
        <span className="fs-25 font-bold text-ink">
          {formatWon(item.price)}
          {item.from && "~"}
        </span>
      </span>
      <span
        className={`mt-3.5 block h-33 fs-22 leading-33 font-semibold whitespace-nowrap ${MAX_BENEFIT_TEXT}`}
      >
        브랜드특가{formatWon(item.brandPrice)}
      </span>
      {item.freeShipping && (
        <span className="mt-5 flex h-30 w-fit items-center r-6 bg-[#f2f2f4] px-7 fs-19.5 text-[#666666]">
          무료배송
        </span>
      )}
    </Pressable>
  );
}
