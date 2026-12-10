/*
 * 칩 "포미위크"의 본문(video1 t133·t134, docs/spec/shop.md 1.C). 쇼핑 탭을 열면 처음 보이는 칩이다.
 *
 * 본문 전체가 광고 그림 두 장이다(글자·혜택 카드·쿠폰까지 그림 안에 있어 따로 그리지 않는다).
 *   - 프로모션 그림: y 248..1320 (720 x 1072)
 *   - 남색 탭 띠 + 그 아래 연파랑 띠의 시작: y 1320..1467 (720 x 147). 연파랑 띠는 하단 탭 밑으로 이어진다.
 * 두 장의 높이를 더하면 본문 맨 위(248)부터 하단 탭 위(1467)까지 꼭 찬다. 그 아래 내용은 영상에 없어(미확인)
 * 만들지 않았으므로 이 칩은 스크롤되지 않는다.
 * 그림 속 혜택 카드·쿠폰받기·남색 탭 칸을 누른 장면은 영상에 없다 → 누를 수 있게 만들지 않았다.
 */
export function PomiWeekPanel() {
  return (
    <section aria-label="포미위크" data-testid="shop-pomi">
      <img
        src="/assets/shop/pomi-promo.png"
        alt="내가 아니까 내가 나선다 FOR ME WEEK 12.07 - 12.13. 페이 머니 10% 할인, 매일 받는 쿠폰팩, 24시간 특가 포미딜. 매일 충전되는 나에게 선물하기 쿠폰팩"
        className="block h-1072 w-720"
        draggable={false}
      />
      <img
        src="/assets/shop/pomi-tabs.png"
        alt="오늘의 포미딜, 특가 셀렉트, 트렌드 키워드, 브랜드 픽, 카테고리 추천"
        className="block h-147 w-720"
        draggable={false}
      />
    </section>
  )
}
