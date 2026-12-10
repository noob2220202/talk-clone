import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import type { ReserveResult } from '@/screens/search/content'
import { CARD_INNER_RIGHT, CARD_LEFT, ROW_PRESS } from '@/screens/search/metrics'
import { ResultCard } from '@/screens/search/ResultCard'
import { ResultPhoto } from '@/screens/search/ResultPhoto'

/*
 * 예약 카드(명세 1.11절, t097·t099 문서 y 3073..4320). 서버 결과라 고정 내용(content.ts)이다.
 *   사진: x 54, 233 x 232, 모서리 10(ResultPhoto). 첫 사진 위 = 카드 위 + 86
 *   줄 높이 = 사진(232)과 글 묶음 중 큰 것, 줄 사이 24(사진 위 3159 → 3415 → 3714 → 3970)
 *   글 묶음(잉크 시작 x 318 → 글자 상자 317, 오른쪽 한계 666.5): 줄중심을 사진 위(I)에서 잰 값과 바로 앞 줄과의 간격
 *     가게 이름  29u 400 #000      I+22, 둘째 줄 I+59(줄 상자 37). 굵기는 textfit 진하기(0.25 · 0.21)가 400 에 가까움(명세 500 을 고침)
 *     분류       23.5u #2d2d2d     이름 + 39(0번 61, 1번 97.5)
 *     가격       할인율 31.5u #ec673d + 잉크 사이 18 + 값 30u 700 #000
 *                분류 뒤 + 39.5(0번 99.5, 1번 138) · 이름 바로 뒤 + 47(2번 69, 3번 68.5)
 *     주소       21.5u #2f2f2f     가격 + 39
 *     영업시간   22u #363636       주소 + 36
 *     태그 알약  높이 36, 바탕 #f8f8f8, 글자 20u #3d3d3d, 안 여백 10, x 317   앞 줄 + 42
 *   1번 줄(글이 가장 긴 줄)의 글 아래 끝이 위 계산으로 I+272.5 인데 다음 사진이 I+299 → 글 묶음 아래 여백 2.5
 *   마지막 사진 아래 → "더보기" 바닥줄 위 35(t099 x 200: 사진 끝 1180.5, 바닥줄 1214.5..1296.5. 명세의 38 을 고침)
 * 줄을 누르면 어디로 가는지는 자료가 없다 → 눌림 표시만.
 */

const PHOTO_H = 232
const TEXT_LEFT = 317 - CARD_LEFT
const TEXT_W = CARD_INNER_RIGHT - 317

export function ReserveResults({ items, more, onEdit }: { items: ReserveResult[]; more: boolean; onEdit: () => void }) {
  return (
    <ResultCard title="예약" bodyTop={86} moreTestId={more ? 'search-more-reserve' : undefined} moreGap={35} testId="search-card-reserve" onEdit={onEdit}>
      <div className="flex flex-col gap-24">
        {items.map((r, i) => (
          <ReserveRow key={r.id} item={r} index={i} />
        ))}
      </div>
    </ResultCard>
  )
}

function ReserveRow({ item, index }: { item: ReserveResult; index: number }) {
  return (
    <div className="relative" style={{ minHeight: u(PHOTO_H) }} data-testid={`search-reserve-${index}`}>
      <Pressable shape="rect" pressColor={ROW_PRESS} className="absolute inset-0">
        <span className="sr-only">{item.name}</span>
      </Pressable>
      <ResultPhoto src={item.photo} height={PHOTO_H} />
      <div className="pointer-events-none relative pt-3.5 pb-2.5" style={{ marginLeft: u(TEXT_LEFT), width: u(TEXT_W) }}>
        <p className="fs-29 leading-37 text-black">{item.name}</p>
        {item.category && <p className="mt-3.5 truncate fs-23.5 leading-34 text-[#2d2d2d]">{item.category}</p>}
        <p className="flex items-center overflow-hidden whitespace-nowrap" style={{ marginTop: u(item.category ? 2.5 : 8.5) }}>
          {item.discount && <span className="mr-14 fs-31.5 leading-40 text-[#ec673d]">{item.discount}</span>}
          <span className="fs-30 leading-40 font-bold text-black">{item.price}</span>
        </p>
        <p className="mt-3 truncate fs-21.5 leading-32 text-[#2f2f2f]">{item.address}</p>
        {item.hours && <p className="mt-4 truncate fs-22 leading-32 text-[#363636]">{item.hours}</p>}
        {item.tag && (
          <div className="mt-8 flex">
            <span className="h-36 min-w-0 truncate r-4 bg-[#f8f8f8] px-10 fs-20 leading-36 text-[#3d3d3d]">{item.tag}</span>
          </div>
        )}
      </div>
    </div>
  )
}
