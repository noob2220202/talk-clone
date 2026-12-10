import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { NOW_CARDS, type NowCard } from '@/screens/more/nowCards'

/*
 * "카카오 나우" 머리줄 + 카드 2열 × 3줄.
 * 잰 값(more-top-page1.jpg, more-scrolled-cards.jpg, more-scrolled-weather.jpg — docs/spec/more.md 1.2·1.4절):
 *   - 머리줄 "카카오 나우": 31.5 굵기 600, 잉크 시작 x 32, 줄 가운데 1418.5 (광고 카드 아래 끝 1344 에서 74.5)
 *   - 카드: 윗변 1461·1853·2245(간격 392 → 줄 사이 20), 높이 372, 열 x 30·369 → 폭 320·321, 열 사이 19
 *   - 카드 모서리 21, 테두리 1(색은 카드마다), 그림자 없음
 *   - 아래 그림: 카드 윗변 + 183 부터 아래 끝까지(189), 카드 폭 전체. 그림 가장자리에 기준의 테두리가 함께 잘려 있어
 *     테두리는 그림 위에 그린다(outline 은 내용 위에 그려진다)
 */
export function NowSection() {
  return (
    <section aria-labelledby="more-now-title">
      {/* 겹쳐 보니 글자가 기준보다 왼쪽 위로 1 씩 나와(잉크 31,1403 ↔ 32,1404) 1 씩 옮겼다(글꼴 차이) */}
      <h2 id="more-now-title" className="mt-54 ml-1 fs-31.5 leading-43 font-semibold text-ink">
        카카오 나우
      </h2>
      <ul className="mt-20 grid gap-x-19 gap-y-20" style={{ gridTemplateColumns: `${u(320)} 1fr` }}>
        {NOW_CARDS.map((card) => (
          <li key={card.key}>
            <NowCardView card={card} />
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * 카드 안 글자 자리(카드 윗변·왼변 기준).
 *   normal(카드 2~6): 제목 30 굵게, 잉크 시작 +30, 줄 가운데 +47.5·+88(줄 간격 40.5), 설명 20.5 줄 가운데 +143.5
 *     → 제목 줄 상자 위 = 47.5 − 40.5/2 = 27.25, 설명 줄 상자 위 = 143.5 − 15 = 128.5 (제목 아래 끝 108.25 에서 20.25)
 *   notice(카드 1): 제목 29 굵게, 잉크 시작 +38, 줄 가운데 +46·+89(줄 간격 43), 설명 21 잉크 시작 +34, 줄 가운데 +142
 *     → 제목 줄 상자 위 = 46 − 21.5 = 24.5, 설명 줄 상자 위 = 127 (제목 아래 끝 110.5 에서 16.5.
 *       겹쳐 보니 이 글꼴로는 설명 글자가 1 위에 그려져 17.5 로 둔다)
 *     제목과 설명의 잉크 시작이 4 다르다. 이 앱 글꼴로는 두 줄 첫 글자("여"·"카")의 잉크가 같은 x 에서 시작해서,
 *     잰 값에 맞추려고 제목만 4 더 들였다(겹쳐 보고 맞춤. 글꼴 차이).
 * 글자의 왼쪽 여백(1)이 있어 상자의 왼쪽은 잉크보다 1 왼쪽이다.
 */
const TEXT_LAYOUT = {
  normal: { box: 'pt-27.25 pl-29', title: 'fs-30 leading-40.5', description: 'mt-20.25 fs-20.5 leading-30' },
  notice: { box: 'pt-24.5 pl-33', title: 'pl-4 fs-29 leading-43', description: 'mt-17.5 fs-21 leading-30' },
}

function NowCardView({ card }: { card: NowCard }) {
  const layout = TEXT_LAYOUT[card.layout ?? 'normal']
  return (
    <Pressable
      shape="rect"
      className="block h-372 w-full overflow-hidden r-21 text-left"
      style={{ backgroundColor: card.background, outline: `${u(1)} solid ${card.border}`, outlineOffset: u(-1) }}
    >
      <span className="flex h-full flex-col text-ink">
        {/*
          글자 칸: 그림이 시작하는 +183 까지. 제목은 늘 2줄이고, 줄이 길면 그 줄만 말줄임.
          오른쪽 여백은 기준에서 글자가 오른쪽 끝에 닿지 않아 잴 수 없다 → 왼쪽과 같게 29.
        */}
        <span className={`block h-183 pr-29 ${layout.box}`}>
          {card.title.map((line, i) => (
            <span key={i} className={`block truncate font-bold ${layout.title}`}>
              {line}
            </span>
          ))}
          <span className={`block truncate ${card.boldDescription ? 'font-bold' : 'font-normal'} ${layout.description}`}>
            {card.description}
          </span>
        </span>
        <img src={card.image} alt="" draggable={false} className="h-189 w-full" />
      </span>
    </Pressable>
  )
}
