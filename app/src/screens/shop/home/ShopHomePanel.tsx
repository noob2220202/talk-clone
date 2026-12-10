import { u } from '@/lib/u'
import { RecommendedDeals } from '@/screens/shop/home/RecommendedDeals'
import { ShortcutCards } from '@/screens/shop/home/ShortcutCards'
import { ShortcutIcons } from '@/screens/shop/home/ShortcutIcons'
import { TodayDeals } from '@/screens/shop/home/TodayDeals'
import { TodayPick } from '@/screens/shop/home/TodayPick'

/*
 * 칩 "홈" 의 본문(주소 /shop?tab=home, video1 t137~t144, docs/spec/shop.md 1.E·1.F·2.1).
 * 위에서부터: 바로가기 카드 줄 → 오늘의 PICK → 바로가기 아이콘 판 → 오늘특가 → 나를 위한 추천 딜.
 * 본문은 y 248 에서 시작한다(ShopTab). 카드 줄 윗변 258 → 위 여백 10.
 *
 * 바탕: 흰색에서 아이콘 판 근처만 아주 옅은 회색(#fafafa)이다. 세로줄 x 15 의 밝기(본문 y, t137·t138·t139):
 *   960 → 255 · 1040 → 254 · 1080 → 253 · 1100 → 252 · 1120~1565 → 250 · 1576 → 253 · 1653 → 254 · 1745~ → 255
 * 영상 압축으로 1~2 단계씩 끊겨 보이므로 960→1120 과 1565→1745 를 곧게 바뀌는 그라데이션으로 둔다.
 * 위치는 본문 맨 위(248)에서 잰 거리로 적는다.
 */
const BODY_TOP = 248
const FADE = [
  ['#ffffff', 960],
  ['#fafafa', 1120],
  ['#fafafa', 1565],
  ['#ffffff', 1745],
] as const
const HOME_BACKGROUND = `linear-gradient(to bottom, ${FADE.map(([color, y]) => `${color} ${u(y - BODY_TOP)}`).join(', ')})`

export function ShopHomePanel() {
  return (
    <div data-testid="shop-home" className="pt-10" style={{ backgroundImage: HOME_BACKGROUND }}>
      <ShortcutCards />
      <TodayPick />
      <ShortcutIcons />
      <TodayDeals />
      <RecommendedDeals />
    </div>
  )
}
