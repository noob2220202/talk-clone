import { useEffect } from "react";
import { useSearchParams } from "react-router";
import { usePromoTooltip } from "@/components/chrome/promoTooltipStore";
import { ChipTabs, type ChipItem } from "@/components/chrome/ChipTabs";
import { ChipTag } from "@/components/chrome/ChipTag";
import { MainAppBar } from "@/components/chrome/MainAppBar";
import { TabScreen } from "@/components/chrome/TabScreen";
import { Editable } from "@/components/edit/Editable";
import {
  MyBagIcon,
  SearchIcon,
  SettingsIcon,
} from "@/components/icons/AppBarIcons";
import { useContent } from "@/data/content";
import { LoadingSpinner } from "@/screens/shop/LoadingSpinner";
import { PomiWeekPanel } from "@/screens/shop/PomiWeekPanel";
import { ShopHomePanel } from "@/screens/shop/home/ShopHomePanel";
import {
  SHOP_CHIPS_KEY,
  coerceLike,
  type ShopChips,
} from "@/screens/shop/home/content";
import { SHOP_CHIPS } from "@/screens/shop/home/defaults";
import { openChipsSheet } from "@/screens/shop/home/shopSheets";
import { readShopPhase } from "@/screens/shop/shopFlags";

/*
 * 쇼핑 탭(docs/spec/shop.md). 기준: 스크린샷3 #23~#26 > 영상3 k036~k062(60.5~92.4초) > video1.
 *
 * 칩은 홈 · 랭킹 · 포미위크 · 톡딜위크(+ "쿠폰" 표) · 나에게 선물(그 뒤는 화면 밖이라 미확인).
 *   - 탭을 열면 홈이 선택되어 있다(영상3 f1447 61.95초 칩이 나타날 때부터 홈, #23). 주소 /shop
 *   - 포미위크는 주소 /shop?tab=pomi(ARCHITECTURE 7절: 같은 화면 안의 보기 상태는 주소 뒤의 값으로). video1 에서만 본 화면
 *   - 랭킹·톡딜위크·나에게 선물은 누른 장면이 없어 눌러도 아무 일도 일어나지 않는다.
 * 상단바: 검색 · MY · 설정(빨간 점). 셋 다 누른 장면이 없어 아무 데도 가지 않는다(chrome 담당).
 * 칩 줄은 머리 영역 안(subBarPlacement 'header'): #24 는 본문이 881 내려간 채로 상단바와 칩 줄이 함께 보인다.
 *   영상3 에서 내릴 때는 상단바·칩 줄이 본문과 1:1 로 올라가 숨고(f1572→f1573), 올릴 때는 상단바가 먼저 내려오고
 *   칩 줄은 나중에 나타났다(f2499~f2516 상단바, f2552~f2578 칩 줄). 이 두 단계 나타남은 공용 TabScreen 에 없다 → 요청.
 * 칩 줄 높이 87(칩 71 + 아래 16) → 본문 맨 위가 y 248(#23 첫 카드 줄 윗변 259 = 248 + 11).
 * 칩 이름과 "쿠폰" 표 글자는 화면 내용(shop.chips, defaults.ts SHOP_CHIPS). 편집 모드에서는 칩 줄 오른쪽 연필(badge)로 시트를 연다 —
 *   칩을 누르는 원래 동작(홈 ↔ 포미위크)은 편집 중에도 그대로 둔다(포미위크 보기의 내용도 고칠 수 있게).
 */
type ShopChip = "home" | "pomi";

function chipItems(chips: ShopChips): ChipItem[] {
  return [
    { key: "home", label: chips.home, testId: "shop-chip-home" },
    { key: "ranking", label: chips.ranking, testId: "shop-chip-ranking" },
    { key: "pomi", label: chips.pomi, testId: "shop-chip-pomi" },
    // 노란 "쿠폰" 표는 공용 ChipTag. 간격 9 는 chrome 이 video1 t131·t134·t137 에서 잰 값(docs/api/chrome.md)
    {
      key: "talkdeal",
      label: chips.talkdeal,
      badge: chips.talkdealBadge ? (
        <ChipTag>{chips.talkdealBadge}</ChipTag>
      ) : undefined,
      badgeGap: 9,
      testId: "shop-chip-talkdeal",
    },
    { key: "gift", label: chips.gift, testId: "shop-chip-gift" },
  ];
}

/** 칩 줄 높이(u): 칩 71 + 아래 여백 16 → 본문 248 부터 */
const SHOP_CHIP_ROW_H = 87;

export function ShopTab() {
  const [params, setParams] = useSearchParams();
  const phase = readShopPhase();
  const chip: ShopChip = params.get("tab") === "pomi" ? "pomi" : "home";
  // 칩 줄은 숨기기가 없다: null 이 저장돼 있어도 기본값
  const storedChips = useContent<ShopChips | null>(SHOP_CHIPS_KEY, SHOP_CHIPS);
  const chips = coerceLike({ ...SHOP_CHIPS, ...storedChips }, SHOP_CHIPS);
  // 하단 탭 위 안내 말풍선은 쇼핑 탭을 연 순간 사라지고 다시 나오지 않는다(video1 t127, promoTooltipStore.ts)
  const dismissPromo = usePromoTooltip((s) => s.dismiss);
  useEffect(() => dismissPromo(), [dismissPromo]);

  const selectChip = (key: string) => {
    if (key === chip || (key !== "home" && key !== "pomi")) return;
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (key === "pomi") next.set("tab", "pomi");
      else next.delete("tab");
      return next;
    });
  };

  // 하단 탭을 누른 직후(영상3 f1389~f1446): 상단바에 제목만 있고 칩 줄도 없다. 가운데에 도는 원.
  if (phase === "spinner") {
    return (
      <>
        <TabScreen appBar={<MainAppBar title="쇼핑" actions={[]} />} />
        {/* 원의 가운데 y 758.9(영상) ≈ 상태바 아래(48)~하단 탭 위(1467)의 가운데 757.5 → 그 영역의 가운데에 둔다 */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center"
          style={{ top: "var(--inset-top)" }}
        >
          <LoadingSpinner />
        </div>
      </>
    );
  }

  return (
    <TabScreen
      appBar={
        <MainAppBar
          title="쇼핑"
          actions={[
            {
              key: "search",
              label: "검색",
              icon: <SearchIcon />,
              testId: "shop-search",
            },
            { key: "my", label: "MY", icon: <MyBagIcon />, testId: "shop-my" },
            {
              key: "settings",
              label: "설정",
              icon: <SettingsIcon />,
              dot: true,
              testId: "shop-settings",
            },
          ]}
        />
      }
      subBar={
        <Editable mode="badge" onEdit={openChipsSheet} label="쇼핑 칩">
          <div>
            <ChipTabs
              scrollable
              rowHeight={SHOP_CHIP_ROW_H}
              testId="shop-chips"
              items={chipItems(chips)}
              value={chip}
              onChange={selectChip}
            />
          </div>
        </Editable>
      }
    >
      {/* blank: 아이콘·칩은 보이고 본문만 흰 빈칸인 순간(영상3 f1448~f1455). skeleton: 사진 자리만 회색(f1457). 검수용 플래그로만 */}
      {phase !== "blank" &&
        (chip === "home" ? (
          <ShopHomePanel skeleton={phase === "skeleton"} />
        ) : (
          <PomiWeekPanel />
        ))}
    </TabScreen>
  );
}
