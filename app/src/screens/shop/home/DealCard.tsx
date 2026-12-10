import type { Ref } from 'react'
import { Pressable } from '@/components/ui/Pressable'
import { formatCount, formatWon } from '@/screens/shop/format'
import { COUPON_TEXT, DISCOUNT_TEXT, MAX_BENEFIT_TEXT, ORIGINAL_PRICE_TEXT, TALKDEAL_TEXT } from '@/screens/shop/home/colors'
import type { DealPrice, RecommendedDeal, SocialProof } from '@/screens/shop/home/products'
import { CouponPercentIcon, HeartOutlineIcon, ShareIcon } from '@/screens/shop/icons'

/*
 * "나를 위한 추천 딜" 의 상품 카드 하나(video1 t140~t142, docs/spec/shop.md 1.F).
 * 위에서부터 그림 → (지역 꼬리표) → 이름 → 가격 줄 → (최대혜택가 줄) → 사회적 증거 줄.
 * 줄의 위치는 그림 아랫변(B)과 앞 줄의 가운데에서 잰 간격으로 쌓는다(t140·t141 의 카드 4장에서 같은 값, ±0.5):
 *   이름 줄 가운데 B + 39 · 가격 줄 가운데 = 이름 + 51.2 · 최대혜택가 줄 가운데 = 가격 + 41.6 ·
 *   사회적 증거 글자 가운데 = 가격 + 53.7(최대혜택가 없음) / 최대혜택가 + 49.8 · 다음 카드 그림 윗변 = 사회적 증거 + 68.6
 * 줄마다 높이를 정해 두고(가격 44 · 최대혜택가 38 · 사회적 증거 40) 그 사이 여백으로 위 간격을 만든다.
 * 이름은 한 줄. 넘치는 예는 영상에 없어(미확인) 말줄임으로 자른다.
 * 카드·공유·하트를 누른 장면은 영상에 없다 → 눌림 표시만.
 */
type DealCardProps = {
  deal: RecommendedDeal
  /** 영상 상품이면 그림 상자를 넘겨받아 "화면에 다 들어왔는지" 본다(토스트) */
  mediaRef?: Ref<HTMLImageElement>
}

export function DealCard({ deal, mediaRef }: DealCardProps) {
  return (
    <article data-testid={`shop-deal-${deal.id}`} className="flex flex-col">
      <Pressable shape="rect" className="flex flex-col text-left" aria-label={deal.name}>
        <span className="block">
          <img
            ref={mediaRef}
            src={deal.image.src}
            alt={deal.image.alt}
            className="block w-full r-29 object-cover"
            style={{ aspectRatio: deal.imageRatio ?? 16 / 9 }}
            draggable={false}
          />
          {/* 지역 꼬리표: 그림 아래 16, 높이 36, 바탕 #f2f2f4, 글자 20u #4a484b (t141 이벤트 카드 "서울") */}
          {deal.region && (
            <span className="mt-16 ml-2 flex h-36 w-fit items-center r-4 bg-[#f2f2f4] px-9.25 fs-20 font-medium text-[#4a484b]">{deal.region}</span>
          )}
          <span className={`${deal.region ? 'mt-13.5' : 'mt-21'} block truncate pl-3 fs-26 leading-36 text-[#040404]`}>{deal.name}</span>
          <PriceRow price={deal.price} freeShipping={deal.freeShipping} />
          {deal.maxBenefit !== undefined && <MaxBenefitRow amount={deal.maxBenefit} />}
        </span>
      </Pressable>
      <SocialRow social={deal.social} />
    </article>
  )
}

/**
 * 가격 줄. 크기가 다른 글자들의 바닥선이 아니라 **줄 가운데**를 맞춘다:
 *   t140 BBQ 는 "25,500원"(34u)과 "28,500원"(22.5u)의 줄 가운데가 둘 다 757 이고 숫자 아랫변은 768 · 765 로 3 차이,
 *   t141 맘스터치도 "20,000원"(37.5u) · "40,000원"(23u) · "무료배송" 의 줄 가운데가 1282~1283 으로 같다.
 *   할인형: 할인율 34.5u 굵게 빨강, 가격 34u 굵게, 원가 22.5u 회색 취소선 (t140 BBQ 잉크: 35..96 · 99..232 · 240..327)
 *   톡딜형: "톡딜가" 28.5u 굵게 파랑, 가격 37.5u, 원가 23u (t141 맘스터치 잉크: 33..110 · 112..259 · 268..355)
 *     "~" 가 붙는 가격은 가격 끝 + 6 에 "~", 그 + 5 에 원가(t141 이벤트 잉크: 112..279 · 285..304 · 309..408)
 *   "· 무료배송" 21u #666666: 점은 원가 끝 + 8, 글자는 점 + 8 (t141 맘스터치 잉크: 점 363..366, 글자 374..450)
 */
function PriceRow({ price, freeShipping }: { price: DealPrice; freeShipping?: boolean }) {
  return (
    <span className="mt-11.25 flex h-44 items-center pl-3 leading-44 whitespace-nowrap">
      {price.kind === 'discount' ? (
        <>
          <span className={`fs-34.5 font-bold ${DISCOUNT_TEXT}`}>{price.rate}%</span>
          <span className="ml-2 fs-34 font-bold text-black">{formatWon(price.price)}</span>
          <span className={`ml-6 fs-22.5 line-through ${ORIGINAL_PRICE_TEXT}`}>{formatWon(price.original)}</span>
        </>
      ) : (
        <>
          <span className={`fs-28.5 font-bold ${TALKDEAL_TEXT}`}>톡딜가</span>
          <span className="fs-37.5 font-semibold text-black">{formatWon(price.price)}</span>
          {price.from && <span className="ml-1.5 fs-37.5 font-semibold text-black">~</span>}
          <span className={`${price.from ? 'ml-2' : 'ml-8'} fs-23 line-through ${ORIGINAL_PRICE_TEXT}`}>{formatWon(price.original)}</span>
        </>
      )}
      {freeShipping && <span className="ml-6.5 fs-21 text-[#666666]">· 무료배송</span>}
    </span>
  )
}

/**
 * 최대혜택가 줄(톡딜형만): "최대혜택가 19,000원" 26.25u 굵게 빨강 → 잉크 15 띄워 % 표(28x22) → 잉크 5 띄워 "쿠폰 할인" 20.5u.
 * t141 맘스터치 잉크: 글자 33..264 · 표 279..308 · "쿠폰 할인" 311..392 (이벤트: 33..279 · 294..322 · 327..407).
 */
function MaxBenefitRow({ amount }: { amount: number }) {
  return (
    <span className="mt-0.5 flex h-38 items-center pl-3 leading-38 whitespace-nowrap">
      <span className={`fs-26.25 font-bold ${MAX_BENEFIT_TEXT}`}>최대혜택가 {formatWon(amount)}</span>
      <CouponPercentIcon className="ml-15 h-22 w-28 shrink-0" />
      <span className={`ml-4 fs-20.5 ${COUPON_TEXT}`}>쿠폰 할인</span>
    </span>
  )
}

/**
 * 사회적 증거 줄 + 공유·하트.
 *   주문형: 작은 사진 3장(x 32..106) + "378개 주문 중이에요"(시작 x 116). 사진은 누가 올린 것인지 알 수 없어 옮기지 않고
 *           #e7e7e7 둥근 사각 자리표시로 그린다(명세 4절).
 *   구경형: 눈 그림(x 34..76) + "5,758명 구경 중이에요"(시작 x 86).
 *   글자 23u / 400, 숫자 부분은 더 진하다(#484e42) · 나머지 #747474 근처.
 *   공유 x 573..610, 하트 x 647..687.5: 두 아이콘의 가운데는 글자 줄 가운데보다 6 위(t140 BBQ 804 ↔ 810.9, 딸기 1389.5 ↔ 1394.9).
 * 영상에서는 같은 카드가 주문형 ↔ 구경형으로 번갈아 바뀌었으나(141.5~142.2초) 주기를 잴 수 없어 한 모양으로 고정했다.
 */
function SocialRow({ social }: { social: SocialProof }) {
  return (
    <div className="relative mt-11.25 flex h-40 items-center pr-2.5">
      {social.kind === 'orders' ? (
        <>
          <OrderPhotosPlaceholder />
          <span className="ml-10 fs-23 leading-40 text-[#7a7a7a]">
            <span className="font-medium text-[#484e42]">{formatCount(social.count)}</span>개 주문 중이에요
          </span>
        </>
      ) : (
        <>
          <img src="/assets/shop/emoji-eyes.png" alt="" className="ml-3 h-26 w-45 shrink-0" draggable={false} />
          <span className="ml-8 fs-23 leading-40 text-[#505050]">{formatCount(social.count)}명 구경 중이에요</span>
        </>
      )}
      <span className="ml-auto flex -translate-y-6 items-center gap-35">
        <Pressable shape="circle" circleSize={64} aria-label="공유" className="flex size-40 items-center justify-center text-ink">
          <ShareIcon className="size-40" />
        </Pressable>
        <Pressable shape="circle" circleSize={64} aria-label="찜" className="flex h-38 w-42 items-center justify-center text-ink">
          <HeartOutlineIcon className="h-38 w-42" />
        </Pressable>
      </span>
    </div>
  )
}

/** 주문한 사람들의 작은 사진 3장(겹침) 자리. x 32..106, 높이 30. 겹친 곳은 흰 테두리로 나눈다 */
function OrderPhotosPlaceholder() {
  return (
    <span aria-hidden="true" className="ml-2 flex shrink-0">
      {[0, 1, 2].map((i) => (
        <span key={i} className={`size-30 r-6 bw-1.5 border-white bg-[#e7e7e7] ${i > 0 ? '-ml-8' : ''}`} />
      ))}
    </span>
  )
}
