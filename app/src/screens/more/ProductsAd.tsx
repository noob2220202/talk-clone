import { Pressable } from '@/components/ui/Pressable'
import type { MoreAd } from '@/screens/more/content'
import { ListChevronIcon } from '@/screens/more/icons'
import { ImageSlot } from '@/screens/more/ImageSlot'

/*
 * 상품 추천 광고(영상3 f2667, k064 — 스크린샷 없음 → ±2). 카드 30,889,660,410, 흰 바탕, 모서리 22.
 *   - 제목 25 중간 굵기, 잉크 시작 61, 줄 가운데 928.5 · "AD" 원 지름 30(630..659 × 912..941) #f1f1f1, 글자 15 굵게 #767676
 *   - 상품 그림 3칸: x 61·268·475, 폭 185, 사이 22, y 962..1146(정사각), 모서리 약 6
 *   - 설명 20.75 보통 굵기, 줄 간격 29, 첫 줄 가운데 1169.8, 두 줄까지(넘치면 말줄임). 잉크 시작 = 그림 왼쪽 + 3
 *   - 아래 줄 위 옅은 가로선: y 1227(카드 위 +338), x 60.5..660.5 → 상품 칸과 같은 폭(61..660)으로 둔다. 영상 f2639·f2667·f2670·f2675
 *     네 프레임 같은 자리에 1226 #fdfdfd · 1227 #f9f9f9 · 1228 #fcfcfc 로 번져 있다. 색은 세 줄의 어두움 합(약 11)을 같은 프레임의
 *     pay 구분선(스크린샷3 #27 에서 #e3ca00, 영상에서 어두움 합이 1.2배로 늘어 보임)으로 되돌린 값 ≈ 10 → #f5f5f5(±2, 미확인)
 *   - 아래 줄: 로고 원 지름 35(60..95 × 1243..1277, 테두리 #ededed) · "114114AI" 21.5 보통 굵기(잉크 시작 104, 줄 가운데 1259.5)
 *     · 꺾쇠(650..658 × 1252..1268)
 * 그림·로고는 영상에만 있어 빈 자리(편집 모드에서 넣는다). 불러오는 중(영상3 f2639)에는 그림 자리가 회색 #e9e9e9 로 보인다
 * — 빈 자리 색과 같다.
 */
export function ProductsAd({ ad, loading }: { ad: MoreAd; loading: boolean }) {
  return (
    <Pressable shape="rect" aria-label={ad.headline} className="block h-410 w-full overflow-hidden r-22 bg-white text-left">
      <span className="relative block h-full text-ink">
        <span className="block pt-22 pl-30 pr-80 truncate fs-25 leading-35 font-medium">{ad.headline}</span>
        <span className="absolute top-23 right-30 flex size-30 items-center justify-center rounded-full bg-[#f1f1f1] fs-15 leading-none font-bold text-[#767676]">
          AD
        </span>
        <span className="mt-16 grid grid-cols-3 gap-x-22 pr-30 pl-31">
          {ad.products.map((item, i) => (
            <span key={i} className="block min-w-0">
              <ImageSlot src={loading ? undefined : item.image} className="aspect-square w-full r-6" />
              <span className="mt-8.25 line-clamp-2 h-58 pl-2 fs-20.75 leading-29 break-keep whitespace-pre-line">{item.caption}</span>
            </span>
          ))}
        </span>
        <span aria-hidden="true" className="absolute top-338 right-30 left-31 h-1 bg-[#f5f5f5]" />
        <span className="absolute inset-x-0 top-354 flex items-center pr-31 pl-30">
          <ImageSlot src={ad.advertiserLogo} className="size-35 shrink-0 rounded-full bw-1 border-[#ededed]" />
          <span className="ml-8 min-w-0 flex-1 truncate fs-21.5 leading-30">{ad.advertiser}</span>
          <ListChevronIcon />
        </span>
      </span>
    </Pressable>
  )
}
