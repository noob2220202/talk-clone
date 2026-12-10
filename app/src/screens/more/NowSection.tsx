import { Editable } from '@/components/edit/Editable'
import { useEditMode } from '@/components/edit/editMode'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { ImageSlot } from '@/screens/more/ImageSlot'
import { openNowCardsSheet } from '@/screens/more/moreSheets'
import type { NowCard } from '@/screens/more/nowCards'
import { useNowCards } from '@/screens/more/useMoreContent'

/*
 * "카카오 나우" 머리줄 + 카드 2열.
 * 잰 값(스크린샷3 #30·#31 — 옛 스크린샷과 같은 자리. docs/spec/more.md 1.5절):
 *   - 머리줄 "카카오 나우": 31.5 굵기 600, 잉크 시작 x 32, 줄 가운데 1418.5 (광고 카드 아래 끝 1344 에서 74.5)
 *   - 카드: 윗변 1461·1853·2245(간격 392 → 줄 사이 20), 높이 372, 열 x 30·369 → 폭 320·321, 열 사이 19
 *   - 카드 모서리 21, 테두리 1(색은 카드마다), 그림자 없음
 *   - 아래 그림: 카드 윗변 + 183 부터 아래 끝까지(189), 카드 폭 전체. 그림 가장자리에 기준의 테두리가 함께 잘려 있어
 *     테두리는 그림 위에 그린다(outline 은 내용 위에 그려진다)
 * 광고 카드가 상품 추천 광고(영상3 k064)일 때는 광고 끝에서 머리줄까지가 3 짧다(afterProductsAd):
 *   영상3 f2639·f2660·f2667·f2675 모두 머리줄 잉크 1355..1385, 카드 윗변 1413 — 동영상 광고와 같은 간격이면 1358.., 1416.
 *   광고 카드 아래 끝(1298/1299)은 앱과 같다. 그래서 광고 높이가 아니라 이 간격이 다르다.
 * 불러오는 중(영상3 f2639, 플래그 moreHomeLoading): 카드 자리가 글·그림 없이 #f0f0f0 바탕 + 테두리로만 보인다(LoadingCard).
 *
 * 편집 모드: 머리줄을 포함한 구역 전체를 누르면 카드 시트가 열린다 — 카드를 다 지워도 머리줄을 눌러 다시 더할 수 있게
 * (검수 2026-12-11: 카드 묶음(ul)에만 걸었을 때는 다 지우면 높이 0 이 되어 열 곳이 없었다).
 * 카드가 하나도 없으면 평소에는 구역을 그리지 않는다(데이터가 없는 구역은 그리지 않는다, ARCHITECTURE 10.1). 편집 모드에서만 머리줄을 남긴다.
 */
type NowSectionProps = {
  loading?: boolean
  /** 바로 위 광고가 상품 추천 광고 모양인가(머리줄까지 3 짧음) */
  afterProductsAd?: boolean
}

export function NowSection({ loading = false, afterProductsAd = false }: NowSectionProps) {
  const cards = useNowCards()
  const editing = useEditMode()
  if (cards.length === 0 && !editing) return null
  return (
    <Editable onEdit={openNowCardsSheet} label="카카오 나우 카드">
      <section data-testid="more-now" aria-labelledby="more-now-title" className={afterProductsAd ? 'mt-51' : 'mt-54'}>
        {/* 겹쳐 보니 글자가 기준보다 왼쪽 위로 1 씩 나와(잉크 31,1403 ↔ 32,1404) 1 씩 옮겼다(글꼴 차이) */}
        <h2 id="more-now-title" className="ml-1 fs-31.5 leading-43 font-semibold text-ink">
          카카오 나우
        </h2>
        <ul className="mt-20 grid gap-x-19 gap-y-20" style={{ gridTemplateColumns: `${u(320)} 1fr` }}>
          {cards.map((card) => (
            <li key={card.key}>{loading ? <LoadingCard /> : <NowCardView card={card} />}</li>
          ))}
        </ul>
      </section>
    </Editable>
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
 * 글자의 왼쪽 여백(1)이 있어 상자의 왼쪽은 잉크보다 1 왼쪽이다. 스크린샷3 의 새 카드 글자 잉크도 같은 자리였다(#30 카드 3: 61..231 × 289..316).
 */
const TEXT_LAYOUT = {
  normal: { box: 'pt-27.25 pl-29', title: 'fs-30 leading-40.5', description: 'mt-20.25 fs-20.5 leading-30' },
  notice: { box: 'pt-24.5 pl-33', title: 'pl-4 fs-29 leading-43', description: 'mt-17.5 fs-21 leading-30' },
}

function NowCardView({ card }: { card: NowCard }) {
  const layout = TEXT_LAYOUT[card.layout]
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
        <span className={`block h-183 shrink-0 pr-29 ${layout.box}`}>
          {card.title.map((line, i) => (
            <span key={i} className={`block truncate font-bold ${layout.title}`}>
              {line}
            </span>
          ))}
          <span className={`block truncate ${card.boldDescription ? 'font-bold' : 'font-normal'} ${layout.description}`}>
            {card.description}
          </span>
        </span>
        <ImageSlot src={card.image} className="h-189 w-full" />
      </span>
    </Pressable>
  )
}

/**
 * 불러오는 중의 카드 자리(영상3 f2639, k063): #f0f0f0 바탕에 테두리 1, 모서리 21. 글·그림은 없다.
 * 테두리 색은 영상이라 바로 잴 수 없어, 색을 아는 카드 1 테두리(#d8dcdf, 스크린샷3 #31)가 같은 자리에서 번진 모양과 견줬다:
 * 윗변 세 줄(1412·1413·1414)이 자리 #f2·#e4·#e9(f2639) 대 카드 1 #f4·#e4·#ee(f2667)로 거의 같아 #dbdbdb 로 둔다(±, 미확인).
 * (검수 뒤 다시 보니 전에는 테두리 없이 그려 윗변 1413 과 옆변 x 30..32 의 선이 빠져 있었다.)
 */
function LoadingCard() {
  return <span aria-hidden="true" className="block h-372 r-21 bw-1 border-[#dbdbdb] bg-[#f0f0f0]" />
}
