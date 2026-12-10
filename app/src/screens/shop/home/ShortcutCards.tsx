import type { ReactNode } from "react";
import { Editable } from "@/components/edit/Editable";
import { Pressable } from "@/components/ui/Pressable";
import { useContent } from "@/data/content";
import { formatWon } from "@/screens/shop/format";
import { DISCOUNT_TEXT } from "@/screens/shop/home/colors";
import {
  SHOP_RECENT_KEY,
  SHOP_WISH_KEY,
  coerceLike,
  type ShopRecent,
  type ShopWish,
} from "@/screens/shop/home/content";
import { SHOP_RECENT, SHOP_WISH } from "@/screens/shop/home/defaults";
import { ShopImage } from "@/screens/shop/home/ShopImage";
import { openRecentSheet, openWishSheet } from "@/screens/shop/home/shopSheets";
import { ChevronRightIcon, WishHeartIcon } from "@/screens/shop/icons";

/*
 * 홈 맨 위 카드 줄(스크린샷3 #23 y 259..438): "최근 본 상품" 카드(x 30..361) · "찜한 상품" 카드(377 부터, 화면 끝에서 잘림).
 *   카드: 높이 180, 바탕 #f8f8f8 + 1u 테두리 #f0f0f0(안쪽 여백은 테두리 안에서 잰다), 반지름 22(모서리 맞추기 22). 카드 사이 15.
 *   제목 22.75u 굵기 600 #2e2e2e, 잉크 왼쪽 = 카드 + 24, 줄 가운데 = 카드 위 + 38.3. "더보기" 19.5u #686868 + 꺾쇠(잉크 327..334).
 *   작은 사진 90x90, 반지름 22, 카드 위 + 68, 왼쪽 + 24 · 사이 7.5(54 · 151 · 249).
 * 찜한 상품 카드의 오른쪽 끝은 화면 밖이라 모른다 → video1 에서 잰 폭 357.75 그대로(화면 안 모습은 같다).
 * 가로로 밀리는지는 기준에 없다(미확인) → 밀리지 않는다. 카드·더보기를 누른 장면도 없다 → 눌림 표시만.
 */
export function ShortcutCards({ skeleton }: { skeleton: boolean }) {
  const recent = coerceLike(
    useContent<ShopRecent | null>(SHOP_RECENT_KEY, SHOP_RECENT),
    SHOP_RECENT,
  );
  const wish = useContent<ShopWish | null>(SHOP_WISH_KEY, SHOP_WISH);
  return (
    <div className="mt-11 flex h-180 gap-15 overflow-hidden pl-30">
      <Editable onEdit={openRecentSheet} label="최근 본 상품">
        <div className="shrink-0">
          <ShortcutCard
            title="최근 본 상품"
            more
            className="w-332"
            testId="shop-home-recent"
          >
            <span className="flex gap-7.5">
              {[recent.image1, recent.image2, recent.image3].map((src, i) => (
                <ShopImage
                  key={i}
                  src={src}
                  skeleton={skeleton}
                  className="size-90 shrink-0 r-22"
                  placeholder="bg-[#e9e9e9]"
                />
              ))}
            </span>
          </ShortcutCard>
        </div>
      </Editable>
      {wish && (
        <WishCard wish={coerceLike(wish, SHOP_WISH)} skeleton={skeleton} />
      )}
    </div>
  );
}

/**
 * 찜한 상품: 이름 19.5u #191919 두 줄(줄 가운데 341.2 · 366.2, 사진 오른쪽 + 16) → 할인율 22u 굵게 빨강(잉크 507..544) ·
 * 값 21.5u 굵게 #191919(잉크 550..633, 줄 가운데 399.8). 하트: 사진 오른쪽 아래(#23 잉크 461.5..481.5 × 389.5..407.5).
 */
function WishCard({ wish, skeleton }: { wish: ShopWish; skeleton: boolean }) {
  return (
    <Editable onEdit={openWishSheet} label="찜한 상품">
      <div className="shrink-0">
        <ShortcutCard
          title="찜한 상품"
          className="w-357.75"
          testId="shop-home-wish"
        >
          <span className="flex items-start">
            {/* 하트는 사진 위에 따로 얹힌 표다: 영상3 f1462~f1469 에서 사진이 아직 회색일 때도 하트가 보였다 */}
            <span className="relative block size-90 shrink-0">
              <ShopImage
                src={wish.image}
                skeleton={skeleton}
                className="size-90 r-22"
                placeholder="bg-[#e9e9e9]"
              />
              <WishHeartIcon className="absolute right-9.5 bottom-9.5 h-18 w-20" />
            </span>
            <span className="ml-15 flex min-w-0 flex-1 flex-col pr-21">
              <span className="mt-1.75 line-clamp-2 fs-19.5 leading-25 text-ink">
                {wish.name}
              </span>
              <span className="mt-6.25 flex items-center gap-4 leading-30 whitespace-nowrap">
                <span className={`fs-22 font-bold ${DISCOUNT_TEXT}`}>
                  {wish.rate}%
                </span>
                <span className="fs-21.5 font-bold text-ink">
                  {formatWon(wish.price)}
                </span>
              </span>
            </span>
          </span>
        </ShortcutCard>
      </div>
    </Editable>
  );
}

function ShortcutCard({
  title,
  more = false,
  className,
  testId,
  children,
}: {
  title: string;
  more?: boolean;
  className: string;
  testId: string;
  children: ReactNode;
}) {
  return (
    <Pressable
      shape="rect"
      data-testid={testId}
      className={`flex h-180 shrink-0 flex-col overflow-hidden r-22 bw-1 border-[#f0f0f0] bg-[#f8f8f8] pt-19.25 pl-23 text-left ${className}`}
    >
      <span className="flex h-36 items-center">
        <span className="fs-22.75 leading-36 font-semibold text-[#2e2e2e]">
          {title}
        </span>
        {more && (
          <span className="ml-auto mr-26 flex items-center fs-19.5 font-semibold text-[#686868]">
            더보기
            <ChevronRightIcon className="ml-6 h-15 w-8" />
          </span>
        )}
      </span>
      <span className="mt-11.75 block">{children}</span>
    </Pressable>
  );
}
