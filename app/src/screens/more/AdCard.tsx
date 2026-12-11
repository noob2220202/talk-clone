import { Editable } from '@/components/edit/Editable'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import type { MoreAd } from '@/screens/more/content'
import { PlayTriangleIcon } from '@/screens/more/icons'
import { ImageSlot } from '@/screens/more/ImageSlot'
import { openAdSheet } from '@/screens/more/moreSheets'
import { ProductsAd } from '@/screens/more/ProductsAd'
import { useMoreAd } from '@/screens/more/useMoreContent'

/*
 * 그리드 아래 광고 카드. 모양 둘(content.ts MoreAd.kind):
 *   video    스크린샷3 의 동영상 광고(NEVER CHANGE) — 기본
 *   products 영상3 k064 의 상품 추천 광고(ProductsAd.tsx)
 * 편집 모드에서 누르면 광고 시트(moreSheets.ts). 플래그 moreHomeLoading 이면 영상3 k063 의 모습(상품 추천, 그림 자리 회색).
 */
export function AdCard({ loading = false }: { loading?: boolean }) {
  const ad = useMoreAd()
  return (
    <Editable onEdit={openAdSheet} label="광고">
      <div data-testid="more-ad">{loading || ad.kind === 'products' ? <ProductsAd ad={ad} loading={loading} /> : <VideoAd ad={ad} />}</div>
    </Editable>
  )
}

/**
 * 동영상 광고. 잰 값(스크린샷3 #27, 카드 30,889,660,455 — docs/spec/more.md 1.3절):
 *   - 그림 660x367. 모습마다(content.ts VideoAdState):
 *       poster  #27 그대로(왼쪽 위 안내 글 2줄 "유료 네트워크 환경에서는…", 오른쪽 위 "AD" 원이 그림에 들어 있다)
 *       playing #28 의 재생 화면(왼쪽 위 음소거 단추 — 지름 49, 검정 20% — 와 "AD" 가 그림에 들어 있다. 반투명 단추라 따로 떼어 그릴 수 없다)
 *       paused  #31: poster 그림 위 가운데에 재생 삼각형 #ededed(불투명, 잉크 330..395 × 그림 위 +150..+220)
 *   - 재생 진행 막대 4, 바탕 #d1d1ce. playing 이면 왼쪽부터 파랑 #52b7ef(#28 은 12.5, #29 는 39.5)
 *   - 아래 띠 84, 흰색. "NEVER CHANGE" 28 보통 굵기, 잉크 시작 x 51, 줄 가운데 = 띠 가운데(1302)
 *   - "알아보기" 버튼 569,1278,102,47: 흰 바탕, 테두리 2 #cccccc, 모서리 5(±1), 글자 20.5 중간 굵기
 *   - 네 모서리 22(위 둘은 그림이 카드 모양대로 잘림)
 * 누른 결과는 기준 자료에 없어 눌림 표시만 한다. 카드 전체가 한 버튼이다(버튼 안에 버튼을 둘 수 없다).
 */
function VideoAd({ ad }: { ad: MoreAd }) {
  return (
    <Pressable shape="rect" aria-label={`${ad.title} 광고 ${ad.button}`} className="block h-455 w-full overflow-hidden r-22 bg-white text-left">
      <span className="flex h-full flex-col">
        <span className="relative block h-367 w-full">
          {/* 멈춤이면 흰 재생 삼각형(#ededed)이 얹힌다 → 그림을 지웠을 때 빈 자리를 #767676 으로(총괄 결정, ImageSlot) */}
          <ImageSlot
            src={ad.state === 'playing' ? ad.playingImage : ad.poster}
            className="h-367 w-full"
            testId="more-ad-image"
            underWhite={ad.state === 'paused'}
          />
          {ad.state === 'paused' && (
            <span className="absolute top-150 left-300">
              <PlayTriangleIcon />
            </span>
          )}
        </span>
        <span aria-hidden="true" className="relative block h-4 bg-[#d1d1ce]">
          {ad.state === 'playing' && <span className="absolute inset-y-0 left-0 bg-[#52b7ef]" style={{ width: u(ad.progress) }} />}
        </span>
        <span className="flex flex-1 items-center justify-between pr-19 pl-19.5 text-ink">
          <span className="truncate fs-28 leading-40">{ad.title}</span>
          {/* 버튼 상자는 띠 가운데보다 0.5 위(1278..1324) → 아래 여백 1 로 맞춘다 */}
          <span className="mb-1 flex h-47 w-102 shrink-0 items-center justify-center r-5 bw-2 border-[#cccccc] fs-20.5 leading-30 font-medium">
            {ad.button}
          </span>
        </span>
      </span>
    </Pressable>
  )
}
