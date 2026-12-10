import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import type { ShopResult } from '@/screens/search/content'
import { TruckIcon } from '@/screens/search/icons'
import { CARD_INNER_RIGHT, CARD_LEFT, ROW_PRESS } from '@/screens/search/metrics'
import { ResultCard } from '@/screens/search/ResultCard'
import { ResultPhoto } from '@/screens/search/ResultPhoto'

/*
 * 쇼핑 카드(명세 1.12절, t098·t099 문서 y 4345 부터). 서버 결과라 고정 내용(content.ts)이다.
 * 기준 영상은 첫 상품의 사진 위 165 까지만 보여 주고 끝났다 → 사진은 보인 만큼(photoHeight)만 그리고,
 * 그 아래(사진의 나머지, 둘째 상품, 카드 아래 끝)는 자료가 없어 "줄 아래 24 에서 카드가 끝난다"로 정했다.
 *   사진: x 54, 233 x photoHeight, 모서리 10. 사진 위 = 카드 위 + 85.5(t099 카드 위 1321.5, 사진 1407)
 *   상품 이름: 29u 400(textfit 진하기 0.21 → 400) #000, 줄중심 I+22 · I+59.5(줄 상자 37), 잉크 시작 318(글자 상자 317)
 *   가격 줄: "25,900원" 30u 700 #000, 줄중심 I+105(이름 끝 줄 + 45)
 *            트럭(잉크 444..468) · "무료"(잉크 474..511, 21.5u #716f72): 가격 잉크 끝 + 10, 트럭 잉크 끝 + 6
 *   판매처 줄: 22u #3e3e3e, 줄중심 I+147.5(가격 + 42.5). 판매처(잉크 끝 435) · 구분선(1 x 18 #dfdfe1, 가운데 449) · "톡딜"(잉크 463)
 *     (t099 를 6배로 보고 다시 잼(verify-search): 처음 값은 "무료"·구분선이 2 오른쪽이었다)
 * 상품을 누르면 어디로 가는지는 자료가 없다 → 눌림 표시만.
 */

const TEXT_LEFT = 317 - CARD_LEFT
const TEXT_W = CARD_INNER_RIGHT - 317

export function ShopResults({ items, more, onEdit }: { items: ShopResult[]; more: boolean; onEdit: () => void }) {
  return (
    <ResultCard title="쇼핑" bodyTop={85.5} moreTestId={more ? 'search-more-shop' : undefined} moreGap={35} testId="search-card-shop" onEdit={onEdit}>
      <div className="flex flex-col gap-24">
        {items.map((item, i) => (
          <ShopRow key={item.id} item={item} index={i} />
        ))}
      </div>
    </ResultCard>
  )
}

function ShopRow({ item, index }: { item: ShopResult; index: number }) {
  return (
    <div className="relative" style={{ minHeight: u(item.photoHeight) }} data-testid={`search-shop-${index}`}>
      <Pressable shape="rect" pressColor={ROW_PRESS} className="absolute inset-0">
        <span className="sr-only">{item.name}</span>
      </Pressable>
      <ResultPhoto src={item.photo} height={item.photoHeight} />
      <div className="pointer-events-none relative pt-3.5" style={{ marginLeft: u(TEXT_LEFT), width: u(TEXT_W) }}>
        <p className="fs-29 leading-37 text-black">{item.name}</p>
        <p className="mt-7 flex items-center overflow-hidden whitespace-nowrap">
          <span className="fs-30 leading-40 font-bold text-black">{item.price}</span>
          {item.shipping && (
            <span className="ml-7 flex items-center text-[#716f72]">
              <TruckIcon />
              {/* "무료" 줄중심이 가격보다 3 위(명세 4532 · 4535) */}
              <span className="relative -top-3 ml-4.5 fs-21.5 leading-32">{item.shipping}</span>
            </span>
          )}
        </p>
        <p className="mt-6.5 flex items-center fs-22 leading-32 whitespace-nowrap text-[#3e3e3e]">
          <span className="min-w-0 truncate">{item.seller}</span>
          {item.sellerLabel && (
            <>
              <span aria-hidden className="h-18 w-1 shrink-0 bg-[#dfdfe1]" style={{ marginLeft: u(11), marginRight: u(12) }} />
              {item.sellerLabel}
            </>
          )}
        </p>
      </div>
    </div>
  )
}
