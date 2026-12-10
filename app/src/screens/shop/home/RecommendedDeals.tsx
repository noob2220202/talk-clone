import { useState } from "react";
import { Editable } from "@/components/edit/Editable";
import { useContent } from "@/data/content";
import {
  SHOP_DEALS_KEY,
  SHOP_FORME_KEY,
  coerceLike,
  sanitizeDeals,
  type ShopDeal,
  type ShopDeals,
  type ShopForMe,
} from "@/screens/shop/home/content";
import { DealCard } from "@/screens/shop/home/DealCard";
import { SHOP_DEALS, SHOP_FORME } from "@/screens/shop/home/defaults";
import { ForMe } from "@/screens/shop/home/ForMe";
import { SectionTitle } from "@/screens/shop/home/SectionTitle";
import { openDealsSheet } from "@/screens/shop/home/shopSheets";
import { useVideoDataToast } from "@/screens/shop/home/useVideoDataToast";

/*
 * "나를 위한 추천 딜 ⓘ" 와 상품 카드 세로 목록(스크린샷3 #24~#26, 영상3 k043~k058).
 *   제목 줄 가운데 → 첫 카드 그림 윗변 49.5(#24 1268.5 → 1318). 카드 폭 660(x 30..690). 카드 사이는 DealCard.
 *   목록 중간(For me 자리)에 "매일 새로운 발견, For me" 구역이 끼고, 목록 끝 뒤에 바닥글이 온다(ShopHomePanel).
 * 영상3 맨 끝에 한 프레임 스친 "찾으시던 상품을 모아봤어요 ⓘ"(f2430, 반쯤 잘림)는 내용을 몰라 만들지 않았다(미확인).
 */
export function RecommendedDeals({ skeleton }: { skeleton: boolean }) {
  const stored = useContent<ShopDeals | null>(SHOP_DEALS_KEY, SHOP_DEALS);
  const forMeStored = useContent<ShopForMe | null>(SHOP_FORME_KEY, SHOP_FORME);
  // 재생 단추가 있는 첫 카드의 그림. 화면에 다 들어오면 데이터 사용 안내 토스트를 띄운다
  const [videoMedia, setVideoMedia] = useState<HTMLSpanElement | null>(null);
  useVideoDataToast(videoMedia);
  const clean = stored ? sanitizeDeals(stored) : null;
  const deals = clean ? clean.items : [];
  const badgeImage = clean ? clean.badgeImage : "";
  // 예전에 저장한 For me(칸이 적던 때)는 빠진 칸만 기본값으로 채운다. 일부러 비운 칸('')은 그대로 둔다
  const forMe = forMeStored
    ? coerceLike({ ...SHOP_FORME, ...forMeStored }, SHOP_FORME)
    : null;
  const firstPlay = deals.find((d) => d.play)?.id;
  const split = forMe ? Math.min(forMe.position, deals.length) : deals.length;
  const renderDeal = (deal: ShopDeal) => (
    <Editable key={deal.id} onEdit={openDealsSheet} label="추천 딜">
      <div>
        <DealCard
          deal={deal}
          badgeImage={badgeImage}
          skeleton={skeleton}
          mediaRef={deal.id === firstPlay ? setVideoMedia : undefined}
        />
      </div>
    </Editable>
  );
  return (
    <section aria-label="나를 위한 추천 딜" data-testid="shop-home-deals">
      <SectionTitle title="나를 위한 추천 딜" info />
      <div className="mt-27.5 flex flex-col px-30">
        {deals.slice(0, split).map(renderDeal)}
      </div>
      {forMe && <ForMe forMe={forMe} skeleton={skeleton} />}
      {split < deals.length && (
        <div className="mt-49 flex flex-col px-30">
          {deals.slice(split).map(renderDeal)}
        </div>
      )}
    </section>
  );
}
