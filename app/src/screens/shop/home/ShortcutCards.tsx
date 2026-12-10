import type { ReactNode } from 'react'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { formatWon } from '@/screens/shop/format'
import { DISCOUNT_TEXT } from '@/screens/shop/home/colors'
import { RECENT_PRODUCTS, SHORTCUT_CARD_PART, WISH_PRODUCT } from '@/screens/shop/home/products'

/*
 * 쇼핑 홈 맨 위의 바로가기 카드 줄(video1 t137 y 258..439.5, docs/spec/shop.md 1.E).
 *   카드 1 "최근 본 상품" x 30..265.75 · 카드 2 "찜한 상품" x 280.5..638.25 · 카드 3 "주문…" x 653.. (화면 밖으로 잘림)
 *   카드 바탕 #f8f8f8, 반지름 22, 높이 181.5, 카드 사이 14.75. 제목 23u / 500 / #1e1e1e, 줄 가운데 = 카드 위 + 39.
 *   상품 그림 92x92(반지름 20)의 윗변 = 카드 위 + 68.5.
 * 줄을 가로로 밀어 보는 장면은 영상에 없다 → 셋째 카드 뒤는 미확인이라 보인 조각까지만 두고 가로로 밀리지 않게 했다.
 * 카드를 누른 장면도 없다 → 눌림 표시만 하고 아무 데도 가지 않는다.
 */
export function ShortcutCards() {
  return (
    <div className="flex h-181.5 gap-14.75 overflow-hidden pl-30">
      <ShortcutCard title="최근 본 상품" className="w-235.75" testId="shop-home-recent">
        <span className="flex gap-4">
          {RECENT_PRODUCTS.map((p) => (
            <Thumb key={p.src} src={p.src} alt={p.alt} />
          ))}
        </span>
      </ShortcutCard>

      <ShortcutCard title="찜한 상품" className="w-357.75" testId="shop-home-wish">
        {/* 그림은 제목보다 1.5 왼쪽에서 시작한다(t137: 제목 잉크 304, 그림 302.5) */}
        <span className="-ml-1.5 flex items-start">
          <Thumb src={WISH_PRODUCT.image.src} alt={WISH_PRODUCT.image.alt} />
          {/* 이름: 19.5u, 줄 간격 25, 줄 가운데 341.3·366.3, 잉크 시작 x 409.5. 넘치면 둘째 줄 끝 말줄임.
              가격 줄: 숫자 아랫변(글자 바닥선) 407, "15%" 22u · "15,900원" 21.5u, 사이 잉크 3 */}
          <span className="ml-14.5 flex min-w-0 flex-1 flex-col pr-21">
            <span className="mt-2.25 line-clamp-2 fs-19.5 leading-25 text-[#121212]">{WISH_PRODUCT.name}</span>
            <span className="mt-5.75 flex items-baseline gap-2.5 leading-30">
              <span className={`fs-22 font-bold ${DISCOUNT_TEXT}`}>{WISH_PRODUCT.discountRate}%</span>
              <span className="fs-21.5 font-bold text-[#030303]">{formatWon(WISH_PRODUCT.price)}</span>
            </span>
          </span>
        </span>
      </ShortcutCard>

      {/* 셋째 카드: 화면 끝에서 잘린 조각 그림(카드 바탕·제목 두 글자 포함). 왼쪽 두 모서리만 둥글다 */}
      <img
        src={SHORTCUT_CARD_PART.src}
        alt={SHORTCUT_CARD_PART.alt}
        className="h-181.5 shrink-0 object-cover object-top"
        style={{ width: u(SHORTCUT_CARD_PART.width ?? 0), borderTopLeftRadius: u(22), borderBottomLeftRadius: u(22) }}
        draggable={false}
      />
    </div>
  )
}

/** 카드 하나: 제목 줄(위 19.5 + 줄 높이 39 → 가운데 = 카드 위 + 39) 아래 10 띄워 내용 */
function ShortcutCard({ title, className, testId, children }: { title: string; className: string; testId: string; children: ReactNode }) {
  return (
    <Pressable
      shape="rect"
      data-testid={testId}
      className={`flex h-181.5 shrink-0 flex-col overflow-hidden r-22 bg-[#f8f8f8] pt-19.5 pl-23.5 text-left ${className}`}
    >
      <span className="block fs-23 leading-39 font-medium text-[#1e1e1e]">{title}</span>
      <span className="mt-10 block">{children}</span>
    </Pressable>
  )
}

/** 상품 그림 92x92, 반지름 20. 자산은 둥근 모서리 바깥(카드 바탕)까지 네모로 잘라 왔으므로 CSS 로 둥글린다 */
function Thumb({ src, alt }: { src: string; alt: string }) {
  return <img src={src} alt={alt} className="size-92 shrink-0 r-20 object-cover" draggable={false} />
}
