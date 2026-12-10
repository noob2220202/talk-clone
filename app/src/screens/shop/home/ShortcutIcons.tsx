import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pressable } from "@/components/ui/Pressable";
import { useContent } from "@/data/content";
import { useImageSrc } from "@/data/images";
import {
  SHOP_ICONS_KEY,
  coerceLike,
  type ShopIcons,
} from "@/screens/shop/home/content";
import { SHOP_ICONS } from "@/screens/shop/home/defaults";
import { ShopImage } from "@/screens/shop/home/ShopImage";
import { readGroceryMode } from "@/screens/shop/shopFlags";

/*
 * 아이콘 다섯 칸(스크린샷3 #23): 흰 판 x 30..689, y 1234..1402(높이 168.5), 반지름 22, 판 안 좌우 여백 11.25 → 칸 폭 127.5.
 *   그림: 칸 가운데에 60x57(#23 y 1267 에서 자름), 판 위 + 33. 이름 21u 굵기 400 #191919, 줄 가운데 1356(판 위 + 122).
 * 말풍선 "톡딜위크 쿠폰팩"(#23): 바탕 #434a51, x 154.5..310, y 1223..1259.5(판 위로 11 올라옴), 반지름은 높이의 반,
 *   글자 19u 굵게 흰색(잉크 170..294, 줄 가운데 1240.5 — 말풍선 가운데), 아래 꼬리 14x7(끝 y 1266.5)이 톡딜 칸 가운데(x 232)를 가리킨다.
 * 칸을 누른 장면은 기준에 없다 → 눌림 표시만.
 * 칸 이름·그림과 말풍선 글자는 화면 내용(shop.icons, defaults.ts SHOP_ICONS) — 편집 모드에서 판을 누르면 openIconsSheet.
 * 칸 자리(다섯)와 장보기 칸의 번갈아 보이기, 말풍선이 둘째 칸 위에 있는 것은 그대로다.
 */
const SLOTS = ["gift", "talkdeal", "live", "grocery", "forme"] as const;
type Slot = (typeof SLOTS)[number];

/** 장보기 칸의 두 그림: 초록 바구니(#23) ↔ 빨간 "Z"(#24) */
type GroceryIcon = "basket" | "z";

/*
 * 장보기 그림이 바뀌는 때(영상3 f1461~f1640, 칸 자리의 채색 잉크 폭을 프레임마다 잼):
 *   바뀌기 시작한 때 65.09 → 66.49 → 67.95초: 한 그림이 약 1.43초씩 머문다.
 *   바뀔 때: 앞 그림이 작아지다가(1 → 0.68, 약 0.18초) 사라지고, 새 그림이 0.44 에서 1 로 커진다(약 0.14초).
 *     예) Z 폭 32 → 22(65.09~65.26) · 바구니 폭 23 → 40 → 47 → 52(65.32~65.45). 가운데는 그대로(x 488 · y 1296).
 *   가속 곡선은 프레임이 성겨 잴 수 없어(미확인) 일정한 빠르기로 둔다.
 */
const GROCERY_SWITCH_MS = 1430;
const SHRINK_TO = 0.68;
const GROW_FROM = 0.44;

/** skeleton: 이름·말풍선은 있고 그림만 아직 없는 순간(영상3 f1460) */
export function ShortcutIcons({ skeleton = false }: { skeleton?: boolean }) {
  const stored = useContent<ShopIcons | null>(SHOP_ICONS_KEY, SHOP_ICONS);
  const icons = coerceLike({ ...SHOP_ICONS, ...stored }, SHOP_ICONS);
  return (
    <div
      data-testid="shop-home-icons"
      className="relative mx-30 flex h-168.5 r-22 bg-white px-11.25"
    >
      {SLOTS.map((slot) => (
        // Pressable 은 내용을 span 하나로 감싼다 → 칸 안 배치는 안쪽 span 에서
        <Pressable
          key={slot}
          shape="rect"
          aria-label={icons[`${slot}Label`] || undefined}
          data-testid={`shop-icon-${slot}`}
          className="relative flex w-127.5 shrink-0 flex-col"
        >
          <span className="flex flex-col items-center">
            {slot === "talkdeal" && icons.tooltip && (
              <CouponTooltip text={icons.tooltip} />
            )}
            <SlotIcon slot={slot} icons={icons} skeleton={skeleton} />
            <span className="mt-17 block h-28 fs-21 leading-28 whitespace-nowrap text-ink">
              {icons[`${slot}Label`]}
            </span>
          </span>
        </Pressable>
      ))}
    </div>
  );
}

/** 칸 그림 60x57. 그림이 비었거나 아직 없으면(skeleton) 같은 크기의 빈칸 */
function SlotIcon({
  slot,
  icons,
  skeleton,
}: {
  slot: Slot;
  icons: ShopIcons;
  skeleton: boolean;
}) {
  if (slot === "grocery" && !skeleton)
    return (
      <GroceryIconImage
        basket={icons.groceryIcon}
        z={icons.groceryIcon2 || icons.groceryIcon}
      />
    );
  return (
    <ShopImage
      src={icons[`${slot}Icon`]}
      skeleton={skeleton}
      className="mt-33 h-57 w-60 shrink-0"
      placeholder=""
    />
  );
}

/** 장보기 그림. 검수용 플래그 shopGrocery 가 basket·z 이면 그 그림에 머문다. 그림이 비면 그 차례에는 빈칸 */
function GroceryIconImage({ basket, z }: { basket: string; z: string }) {
  const sources: Record<GroceryIcon, string | undefined> = {
    basket: useImageSrc(basket || undefined),
    z: useImageSrc(z || undefined),
  };
  const mode = readGroceryMode();
  const [shown, setShown] = useState<GroceryIcon>("basket");
  useEffect(() => {
    if (mode !== "auto") return;
    const timer = setInterval(
      () => setShown((v) => (v === "basket" ? "z" : "basket")),
      GROCERY_SWITCH_MS,
    );
    return () => clearInterval(timer);
  }, [mode]);
  const icon = mode === "auto" ? shown : mode;
  return (
    <span className="relative mt-33 block h-57 w-60 shrink-0">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={icon}
          data-testid={`shop-grocery-${icon}`}
          className="absolute inset-0 block h-57 w-60"
          initial={{ scale: GROW_FROM }}
          animate={{
            scale: 1,
            transition: { duration: 0.14, ease: "linear" },
          }}
          exit={{
            scale: SHRINK_TO,
            transition: { duration: 0.18, ease: "linear" },
          }}
        >
          {sources[icon] && (
            <img
              src={sources[icon]}
              alt=""
              className="block h-57 w-60"
              draggable={false}
            />
          )}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * 톡딜 칸 위 말풍선. 칸 가운데(x 232.5)에 맞춘다: 말풍선 가운데 232.25.
 * 폭은 글자 상자("톡딜위크 쿠폰팩" 약 127) + 좌우 여백 14.75 → 156.5(#23 x 153.9..310.4). 편집으로 글자를 바꾸면 그 여백을 지킨 채 늘고 준다.
 */
function CouponTooltip({ text }: { text: string }) {
  return (
    <span className="pointer-events-none absolute -top-11 left-1/2 flex -translate-x-1/2 flex-col items-center">
      <span className="flex h-36.5 min-w-36.5 items-center justify-center rounded-full bg-[#434a51] px-14.75 fs-19 font-bold whitespace-nowrap text-white">
        {text}
      </span>
      <svg
        viewBox="0 0 14 7"
        className="h-7 w-14 text-[#434a51]"
        aria-hidden="true"
      >
        <path d="M0 0 H14 L7 7 Z" fill="currentColor" />
      </svg>
    </span>
  );
}
