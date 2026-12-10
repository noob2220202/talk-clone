import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { PICK_CARDS } from '@/screens/shop/home/products'
import { SectionTitle } from '@/screens/shop/home/SectionTitle'

/*
 * "오늘의 PICK ⓘ" 와 큰 상품 카드 가로 줄(video1 t137, docs/spec/shop.md 1.E).
 *   제목 줄 가운데 510.5 · 카드 y 563.5..1211.5(높이 648), 반지름 29.
 *   카드 1 x 29.5..495.5(폭 466) · 카드 2 x 510.. (화면 밖으로 잘림, 카드 사이 14.5).
 *   그림 자산은 이 상자를 감싸는 정수 칸(29,563,467,649)으로 잘라 가장자리 흐림까지 들어 있으므로
 *   크기를 바꾸지 않고 그 칸 그대로(x 29, y 563, 467x649) 놓는다. 크기를 0.5 씩 줄이면 그림 속 글자가 다시 흐려진다.
 * 카드의 가격·이름은 모두 그림 안에 있다. 가로로 밀어 보는 장면이 없어 보인 조각까지만 둔다.
 */
export function TodayPick() {
  return (
    <section aria-label="오늘의 PICK">
      {/* 카드 줄 아래(439.5) → 제목 줄 상자 위(510.5 − 22) */}
      <SectionTitle title="오늘의 PICK" info className="mt-49" />
      <div className="mt-30.5 flex gap-14 overflow-hidden pl-29">
        {PICK_CARDS.map((card) => (
          <Pressable
            key={card.src}
            shape="rect"
            data-testid="shop-home-pick"
            className="flex h-649 shrink-0 overflow-hidden"
            // 화면 끝에서 잘린 조각은 왼쪽 두 모서리만 둥글다
            style={{
              width: u(card.width ?? 467),
              borderRadius: card.width ? `${u(29)} 0 0 ${u(29)}` : u(29),
            }}
          >
            <img src={card.src} alt={card.alt} className="block h-649 object-cover object-left" style={{ width: u(card.width ?? 467) }} draggable={false} />
          </Pressable>
        ))}
      </div>
    </section>
  )
}
