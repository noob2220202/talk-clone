import { useState } from 'react'
import { DealCard } from '@/screens/shop/home/DealCard'
import { RECOMMENDED_DEALS } from '@/screens/shop/home/products'
import { SectionTitle } from '@/screens/shop/home/SectionTitle'
import { useVideoDataToast } from '@/screens/shop/home/useVideoDataToast'

/*
 * "나를 위한 추천 딜 ⓘ" 와 상품 카드 세로 목록(video1 t139~t143, docs/spec/shop.md 1.F·2.1).
 *   제목 줄 가운데 2148.7 → 첫 카드 그림 윗변 2199.5. 카드 폭 660(x 30..690).
 *   카드 사이: 사회적 증거 줄 가운데 → 다음 그림 윗변 68.8 (카드 1→2 그림 윗변 간격 583.8 · 2→3 584.2 · 4→5 621.1 · 5→6 585.5).
 * 영상은 7번째 카드의 그림 윗부분에서 끝난다(이름·가격이 안 보여 만들지 않음). 목록의 끝은 미확인.
 */
export function RecommendedDeals() {
  // 영상 상품의 그림 요소. 화면에 다 들어오면 데이터 사용 안내 토스트를 띄운다
  const [videoMedia, setVideoMedia] = useState<HTMLImageElement | null>(null)
  useVideoDataToast(videoMedia)

  return (
    <section aria-label="나를 위한 추천 딜">
      {/* 꼬리표 아래(2082.3) → 제목 줄 상자 위(2148.7 − 22) */}
      <SectionTitle title="나를 위한 추천 딜" info className="mt-44.5" />
      <div className="mt-28.75 flex flex-col gap-48.75 px-30 pb-48.75">
        {RECOMMENDED_DEALS.map((deal) => (
          <DealCard key={deal.id} deal={deal} mediaRef={deal.video ? setVideoMedia : undefined} />
        ))}
      </div>
    </section>
  )
}
