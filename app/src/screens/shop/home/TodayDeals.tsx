import { Editable } from "@/components/edit/Editable";
import { Pressable } from "@/components/ui/Pressable";
import { useContent } from "@/data/content";
import { u } from "@/lib/u";
import { formatCount } from "@/screens/shop/format";
import { GRAY_TEXT } from "@/screens/shop/home/colors";
import {
  SHOP_TODAY_KEY,
  sanitizeToday,
  type ShopToday,
  type ShopTodayItem,
} from "@/screens/shop/home/content";
import { SHOP_TODAY } from "@/screens/shop/home/defaults";
import { SectionTitle } from "@/screens/shop/home/SectionTitle";
import { ShopImage } from "@/screens/shop/home/ShopImage";
import { openTodaySheet } from "@/screens/shop/home/shopSheets";

/*
 * 오늘특가(스크린샷3 #24, 본문 881 내려간 화면). 제목 줄 가운데 594.9 → 날짜 줄 648.5(28.5u 굵게 #767676, 둘째 날 x 542) →
 * 카드 687..1034: 그림 495x348(반지름 29). 그림 아래 72 는 회색 띠 #787a79(사진은 930..962 에서 이 색으로 옅어짐 — 자른 그림에 들어 있다),
 *   그 안 알약 x 53.5..501.5, y 964.5..1019(#e5e5e5, 끝이 둥긂) + "3,333개 한정" 22.25u 굵기 500 #2e2e2e 가운데(잉크 215..338 × 981..1003).
 * 그림 아래: 이름 23.25u 굵기 500 #191919(1065) · "판매예정" 28u 굵게 #595959(1104) · "5,362명이 보고있어요" 23u #767676(1141.9) ·
 *   꼬리표 "인당 1개 한정" 19u 굵기 600 #595959, 바탕 #f0f0f0, x 34..155.5, y 1168..1201.
 * 둘째 카드(540 부터)는 화면 끝에서 잘린다. 알림 단추(그림 오른쪽 위 종)는 자른 그림에 들어 있다(누른 장면 없음).
 * 날짜를 누른 장면·가로로 미는 장면은 기준에 없다(미확인) → 아무 일도 없다.
 */
export function TodayDeals({ skeleton }: { skeleton: boolean }) {
  const stored = useContent<ShopToday | null>(SHOP_TODAY_KEY, SHOP_TODAY);
  if (!stored) return null;
  const today = sanitizeToday(stored);
  return (
    <section data-testid="shop-home-today">
      <SectionTitle title="오늘특가, 카카오에서 깎아 드림" />
      <div
        className={`mt-13.5 flex h-36 items-center gap-0 px-30 fs-28.5 leading-36 font-bold ${GRAY_TEXT}`}
      >
        <span className="w-510">{today.firstDate}</span>
        <span>{today.secondDate}</span>
      </div>
      <Editable onEdit={openTodaySheet} label="오늘특가">
        <div className="mt-20.5 flex gap-15 overflow-hidden pl-30">
          {today.items.map((item) => (
            <TodayCard key={item.id} item={item} skeleton={skeleton} />
          ))}
        </div>
      </Editable>
    </section>
  );
}

function TodayCard({
  item,
  skeleton,
}: {
  item: ShopTodayItem;
  skeleton: boolean;
}) {
  const width = item.imageWidth > 0 ? item.imageWidth : 495;
  return (
    <Pressable
      shape="rect"
      aria-label={item.name}
      data-testid={`shop-today-${item.id}`}
      className="flex w-495 shrink-0 flex-col text-left"
    >
      <span className="relative block h-348 w-495 overflow-hidden r-29 bg-[#787a79]">
        {/* 그림 폭은 내용(imageWidth)에서 온다 → style. 잘린 둘째 카드는 보이는 폭만(늘려서 흐려지지 않게) */}
        <ShopImage
          src={item.image}
          skeleton={skeleton}
          className={item.limit > 0 ? "h-275" : "h-348"}
          style={{ width: u(width) }}
          placeholder="bg-[#f7f7f7]"
        />
        {item.limit > 0 && (
          <span className="absolute top-277.5 right-23.5 left-23.5 flex h-54.5 items-center justify-center rounded-full bg-[#e5e5e5] pt-3 fs-22.25 font-medium text-[#2e2e2e]">
            {formatCount(item.limit)}개 한정
          </span>
        )}
      </span>
      <span className="mt-12 block h-36 truncate pl-4 fs-23.25 leading-36 font-medium text-ink">
        {item.name}
      </span>
      {item.status && (
        <span className="mt-1 block h-40 pl-4 fs-28 leading-40 font-bold text-ink-sub">
          {item.status}
        </span>
      )}
      <span className={`mt-1 block h-34 pl-4 fs-23 leading-34 ${GRAY_TEXT}`}>
        {formatCount(item.watching)}명이 보고있어요
      </span>
      {item.perPerson && (
        <span className="mt-9 ml-4 flex h-33 w-fit items-center r-4 bg-[#f0f0f0] px-8 fs-19 font-semibold text-ink-sub">
          {item.perPerson}
        </span>
      )}
    </Pressable>
  );
}
