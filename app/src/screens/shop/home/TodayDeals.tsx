import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { formatCount } from '@/screens/shop/format'
import { TODAY_DEALS, type TodayDeal } from '@/screens/shop/home/products'
import { SectionTitle } from '@/screens/shop/home/SectionTitle'

/*
 * "오늘특가, 카카오에서 깎아 드림"(video1 t139 = 본문을 1213 내린 화면, docs/spec/shop.md 1.F).
 * 날짜별 칸이 가로로 놓이고 둘째 칸은 화면 오른쪽 끝에서 잘린다. 가로로 밀어 보는 장면은 영상에 없어 보인 데까지만 둔다.
 *
 * 칸 하나(본문 y, 스크롤 0 기준):
 *   날짜      29u / 500 / #626262, 줄 가운데 1529.3, 시작 x 32
 *   그림      y 1568.4..1915.6(347.2), x 30.3..524.8(폭 494.5), 반지름 30. 둘째 칸 그림은 x 539 부터
 *             (자산은 정수 칸 30,1568,495,348 로 잘렸으므로 그 칸 그대로 놓는다)
 *   이름      23u / 400 / #000000, 줄 가운데 1946, 한 줄(넘치면 말줄임)
 *   상태      "판매예정" 28.5u / 500 / #3f3d3e, 줄 가운데 1984.5
 *   보는 사람 "N명이 보고있어요" 23u / 400 / #747474, 줄 가운데 2023
 *   꼬리표    y 2048.7..2082.3(높이 33.6), 바탕 #f2f0f1, 글자 19u / 500 / #4c4a4b, 좌우 안쪽 7, 반지름 4(미확정)
 */
// 그림 자산(30,1568,495,348 ← t139)을 크기 그대로 놓는다(PICK 과 같은 까닭). 칸 사이 14 → 둘째 칸 539
const COLUMN_W = 495

export function TodayDeals() {
  return (
    <section aria-label="오늘특가">
      {/* 아이콘 판 아래(1401.5) → 제목 줄 상자 위(1474.5 − 22) */}
      <SectionTitle title="오늘특가, 카카오에서 깎아 드림" className="mt-51" />
      <div className="flex gap-14 overflow-hidden pl-30">
        {TODAY_DEALS.map((deal) => (
          <DealColumn key={deal.date} deal={deal} />
        ))}
      </div>
    </section>
  )
}

function DealColumn({ deal }: { deal: TodayDeal }) {
  return (
    <div className="flex shrink-0 flex-col" style={{ width: u(COLUMN_W) }}>
      {/* 날짜 탭(누른 장면 없음). 제목 줄 아래(1496.5) → 줄 상자 위(1529.3 − 20) */}
      <span className="mt-12.75 block pl-2 fs-29 leading-40 font-medium text-[#626262]">{deal.date}</span>
      <Pressable shape="rect" data-testid="shop-home-deal" className="mt-18.75 flex flex-col text-left">
        <span className="block">
          <img
            src={deal.image.src}
            alt={deal.image.alt}
            className="block h-348 object-cover object-left"
            style={{ width: u(deal.image.width ?? COLUMN_W), borderRadius: deal.image.width ? `${u(30)} 0 0 ${u(30)}` : u(30) }}
            draggable={false}
          />
          <span className="mt-14 block truncate pl-5 fs-23 leading-32 text-black">{deal.name}</span>
          <span className="mt-3.5 block pl-5 fs-28.5 leading-38 font-medium text-[#3f3d3e]">{deal.status}</span>
          <span className="mt-3.5 block pl-5 fs-23 leading-32 text-[#747474]">{formatCount(deal.watching)}명이 보고있어요</span>
          <span className="mt-9.75 ml-5.5 flex h-33.5 w-fit items-center r-4 bg-[#f2f0f1] px-7 fs-19 font-medium text-[#4c4a4b]">{deal.limit}</span>
        </span>
      </Pressable>
    </div>
  )
}
