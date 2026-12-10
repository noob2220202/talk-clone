import { Editable } from "@/components/edit/Editable";
import { u } from "@/lib/u";
import { RecommendedDeals } from "@/screens/shop/home/RecommendedDeals";
import { ShopFooter } from "@/screens/shop/home/ShopFooter";
import { ShortcutCards } from "@/screens/shop/home/ShortcutCards";
import { ShortcutIcons } from "@/screens/shop/home/ShortcutIcons";
import { TodayBrand } from "@/screens/shop/home/TodayBrand";
import { TodayDeals } from "@/screens/shop/home/TodayDeals";
import { TodayPick } from "@/screens/shop/home/TodayPick";
import { openIconsSheet } from "@/screens/shop/home/shopSheets";

/*
 * 쇼핑 "홈" 칩의 본문(docs/spec/shop.md 3절). 위에서부터(본문 좌표 = 화면 y − 248, #23 본문 0 · #24 본문 881):
 *   카드 줄 11..191 → 오늘의 PICK 제목 줄 가운데 264(카드 줄 아래 51) · 카드 315..963 → 아이콘 판 986..1154.5(카드 아래 23) →
 *   오늘특가 제목 줄 가운데 1227.9(판 아래 51.5) … 꼬리표 아래 끝 1834 → (Today's Brand) → 나를 위한 추천 딜 제목(꼬리표 아래 45.5) →
 *   추천 딜 카드들(중간에 For me) → 바닥글.
 *   Today's Brand 는 영상3 에만 있다(#24 는 오늘특가 바로 뒤가 추천 딜). 그 위아래 간격은 영상(f1672·f1721)에서 잰 값.
 * 바탕: 흰색 → 694.75~882.25 에서 #fafafa 로 → 1257.9~1444.2 에서 다시 흰색(#23·#24 의 바탕을 37.5 마다 잼).
 * 아이콘 판은 늘 보이므로, 편집 모드에서 누르면 아이콘 판 시트(칸 이름·그림·말풍선)를 열고, 그 안의 "구역 보이기/숨기기" 단추로
 *   구역 시트를 연다(숨긴 구역을 되돌릴 길).
 */
const PAGE_BG = `linear-gradient(to bottom, #ffffff ${u(694.75)}, #fafafa ${u(882.25)}, #fafafa ${u(1257.9)}, #ffffff ${u(1444.2)})`;

export function ShopHomePanel({ skeleton = false }: { skeleton?: boolean }) {
  return (
    <div data-testid="shop-home" style={{ backgroundImage: PAGE_BG }}>
      <ShortcutCards skeleton={skeleton} />
      <div className="mt-51">
        <TodayPick />
      </div>
      <Editable onEdit={openIconsSheet} label="아이콘 판">
        <div className="mt-23">
          <ShortcutIcons skeleton={skeleton} />
        </div>
      </Editable>
      <div className="mt-51.5">
        <TodayDeals skeleton={skeleton} />
      </div>
      {/* Today's Brand 가 있으면: 오늘특가 꼬리표 아래 50.5 에 제목 줄(영상3 f1672 658.5 → 709.1), 끝에 구분 띠(TodayBrand) */}
      <div className="mt-50.5 empty:hidden">
        <TodayBrand skeleton={skeleton} />
      </div>
      <div className="mt-45.5">
        <RecommendedDeals skeleton={skeleton} />
      </div>
      <ShopFooter />
    </div>
  );
}
