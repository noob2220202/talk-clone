import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { SHORTCUT_ICONS, SHORTCUT_TOOLTIP } from '@/screens/shop/home/products'

/*
 * 바로가기 아이콘 판(video1 t137, docs/spec/shop.md 1.E).
 *   판: x 30..689(폭 659), y 1233..1401.5(높이 168.5), 흰 바탕, 반지름 22. 바깥 바탕은 #fafafa 라 흰 판이 겨우 보인다.
 *   칸 5개의 가운데 x 105.5 · 232.5 · 360 · 487.5 · 614.5 (간격 127.25) → 판 안쪽 좌우 11.5 를 빼고 5등분.
 *   그림: 칸 가운데, y 1268..1326(판 위 + 35). 이름: 21u / 400 / #151515, 줄 가운데 1356(판 위 + 123).
 *   말풍선 "톡딜위크 쿠폰팩": "톡딜" 칸 가운데 위, x 154.7..311.1 · y 1223.5..1260.5(판 윗변보다 9.5 위로 걸침), #434a51 알약.
 *   글자 19u / 600 / 흰색, 잉크 170..294.5 → 좌우 안쪽 15. 글자 줄 가운데 1240.5 는 알약 가운데(1242)보다 1.5 위.
 *   꼬리: 밑변 폭 20, 끝이 밑변에서 7 아래(1267.5, 가리키는 곳 = 칸 가운데). 가장자리는 영상 흐림의 50% 지점으로 잼.
 * 아이콘을 누른 장면은 영상에 없다 → 눌림 표시만.
 * 장보기 그림은 영상에서 초록 바구니 ↔ 빨간 "Z" 로 바뀌었다(137.3~139.4초). 바뀌는 주기를 잴 수 없어(미확인) 바구니로 고정했다.
 */
export function ShortcutIcons() {
  return (
    <div className="mx-30 mt-21 flex h-168.5 r-22 bg-white px-11.5">
      {SHORTCUT_ICONS.map((item) => (
        <div key={item.key} className="relative flex-1">
          <Pressable shape="rect" data-testid={`shop-home-icon-${item.key}`} className="flex size-full flex-col items-center">
            <span className="flex flex-col items-center pt-35">
              <img src={item.icon} alt="" className="h-58 shrink-0" style={{ width: u(item.width) }} draggable={false} />
              <span className="mt-10 block fs-21 leading-40 whitespace-nowrap text-[#151515]">{item.label}</span>
            </span>
          </Pressable>
          {item.key === SHORTCUT_TOOLTIP.iconKey && <Tooltip text={SHORTCUT_TOOLTIP.text} />}
        </div>
      ))}
    </div>
  )
}

function Tooltip({ text }: { text: string }) {
  return (
    <div className="pointer-events-none absolute -top-9.5 left-1/2 flex -translate-x-1/2 flex-col items-center">
      <span className="flex h-37 items-center rounded-full bg-[#434a51] px-15 pb-3 fs-19 leading-none font-semibold whitespace-nowrap text-white">{text}</span>
      <svg viewBox="0 0 20 7" className="h-7 w-20" aria-hidden="true">
        <path d="M0 0 H20 L10 7 Z" fill="#434a51" />
      </svg>
    </div>
  )
}
