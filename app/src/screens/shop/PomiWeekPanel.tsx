import { Editable } from "@/components/edit/Editable";
import { openEditSheet } from "@/components/edit/editSheets";
import { resetContentAction } from "@/components/edit/resetContentAction";
import { readContent, useContent } from "@/data/content";
import { setContent } from "@/data/edit";
import { coerceLike } from "@/screens/shop/home/content";
import { ShopImage } from "@/screens/shop/home/ShopImage";

/*
 * 칩 "포미위크"의 본문(video1 t133·t134, docs/spec/shop.md 5절). 영상3·스크린샷3 에는 이 칩을 누른 장면이 없다.
 * 본문 전체가 광고 그림 두 장이다: 프로모션 그림 y 248..1320(720 x 1072) + 남색 탭 띠 y 1320..1467(720 x 147).
 * 전에는 video1 프레임에서 자른 그림을 썼으나 흐려서(480p 를 늘림) 뺐다(COMMON: 흐린 자산 금지).
 * 선명한 원본(스크린샷)이 없어 같은 크기의 회색 자리로 두고, 편집 모드에서 그림을 넣을 수 있게 했다(키 shop.pomi).
 * 그 아래 내용은 영상에 없어(미확인) 만들지 않았으므로 이 칩은 스크롤되지 않는다. 그림 속을 누른 장면도 없다.
 */
export const SHOP_POMI_KEY = "shop.pomi";
type ShopPomi = { promo: string; tabs: string };
const SHOP_POMI: ShopPomi = { promo: "", tabs: "" };

function openPomiSheet(): void {
  const current = coerceLike(
    readContent<ShopPomi | null>(SHOP_POMI_KEY, SHOP_POMI),
    SHOP_POMI,
  );
  openEditSheet<{ promo?: string; tabs?: string }>({
    title: "포미위크",
    value: {
      promo: current.promo || undefined,
      tabs: current.tabs || undefined,
    },
    fields: [
      {
        kind: "image",
        key: "promo",
        label: "프로모션 그림",
        shape: "rect",
        help: "720 × 1072 자리에 꽉 채워 보입니다.",
      },
      {
        kind: "image",
        key: "tabs",
        label: "아래 탭 띠 그림",
        shape: "rect",
        help: "720 × 147 자리에 꽉 채워 보입니다.",
      },
    ],
    onSave: (v) =>
      setContent(SHOP_POMI_KEY, { promo: v.promo ?? "", tabs: v.tabs ?? "" }),
    actions: [resetContentAction(SHOP_POMI_KEY)],
    testId: "edit-sheet-shop-pomi",
  });
}

export function PomiWeekPanel() {
  const pomi = coerceLike(
    useContent<ShopPomi | null>(SHOP_POMI_KEY, SHOP_POMI),
    SHOP_POMI,
  );
  return (
    <Editable onEdit={openPomiSheet} label="포미위크">
      <section aria-label="포미위크" data-testid="shop-pomi">
        <ShopImage
          src={pomi.promo}
          className="h-1072 w-720"
          placeholder="bg-[#f7f7f7]"
          alt="포미위크 프로모션"
        />
        <ShopImage
          src={pomi.tabs}
          className="h-147 w-720"
          placeholder="bg-[#eeeeee]"
          alt="포미위크 탭"
        />
      </section>
    </Editable>
  );
}
