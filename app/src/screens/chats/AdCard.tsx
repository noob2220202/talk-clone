import { Editable } from '@/components/edit/Editable'
import { Pressable } from '@/components/ui/Pressable'
import { useImageSrc } from '@/data/images'
import { u } from '@/lib/u'
import { openAdCardSheet } from '@/screens/chats/adSheets'
import type { AdCard as AdCardContent } from '@/screens/chats/content'
import { AD_CARD_GAP_TOP } from '@/screens/chats/metrics'

/*
 * 본문 맨 위 광고 카드: chats.jpg 30,262,660,187, 바탕 #f3f3f3, 모서리 22, 테두리·그림자 없음(명세 1.1.3).
 * 카드 안 좌표는 카드 왼쪽 위(30, 262)를 0 으로 적었다.
 *   제목: 잉크 x 88(→58), 23u 굵게(700) #191919, 줄중심 306(→44)
 *   작은 글 두 줄: #939393, 13.5u · 14u 보통, 줄중심 337.4(→75.4) · 354.5(→92.5)
 *     (둘째 줄은 처음에 353.6 으로 적었는데, 캡처와 겹쳐 맞춰 보니 기준이 0.8~1 아래였다)
 *   작은 칩: y 377..416(→115, 높이 39), 바탕 #e7e7e7, 글 17u #424242. 칩 x 88..199 · 207..273 · 280..360, 글 잉크는 칩 왼쪽 끝 + 10
 *     → 우리 글꼴로 좌우 여백 9 · 칩 사이 7.5 이면 칩 세 개의 양 끝이 1 안으로 맞는다(글자 폭이 글꼴마다 조금 달라 여백으로 맞춤)
 *   그림: 415,275 → (385, 13), 218 x 161, 모서리 10
 *   AD: 649,273 → (619, 11), 흰 원 30, "AD" 15.5u 굵게 #757575. 글 잉크 y 283..293 → 원 가운데보다 1.5 아래라 위 여백 3
 * 누른 장면이 없다 → 눌림 표시만. 불러오는 중(플래그)에는 같은 자리를 비워 둔다(video1 t072, t080).
 * 글이 길어지면 그림 앞(카드 안 x 375)에서 자른다: 제목·작은 글은 "…", 칩 줄은 넘친 칩을 가린다(기준에는 긴 예가 없다 — 겹치지 않게만).
 * 작은 글은 잰 자리가 두 줄뿐이라 두 줄까지만 그린다(셋째 줄은 칩 줄과 겹친다).
 *
 * 편집: 내용은 화면 내용(content 표 'chats.adCard', 기본값 content.ts)이다. 편집 모드에서 누르면 광고 카드 시트(adSheets.ts).
 *   그림은 자산 경로 또는 편집에서 고른 사진('img:<id>', useImageSrc 로 풀어 그림). 비율이 달라도 자리를 꽉 채워 자른다
 *   (object-cover — 기본 그림은 자리와 크기가 같아 평소 모습 그대로: ad-a-art 218x161, ad-c·d-card 660x187). 그림이 없으면 그리지 않는다.
 *   작은 글·칩의 key 는 차례(i): 같은 글을 두 번 넣어도 겹치지 않게(점검 audit-quality — 순서가 바뀌지 않는 목록).
 */
export function AdCard({ ad, blank = false }: { ad: AdCardContent; blank?: boolean }) {
  if (blank) return <div aria-hidden className="mx-30 h-187" style={{ marginTop: u(AD_CARD_GAP_TOP) }} />
  return (
    <Editable onEdit={openAdCardSheet}>
      <div
        className="relative mx-30 h-187 overflow-hidden r-22 bg-[#f3f3f3]"
        style={{ marginTop: u(AD_CARD_GAP_TOP) }}
        data-testid="chats-ad-card"
      >
        <Pressable shape="rect" className="absolute inset-0">
          <span className="sr-only">{ad.label}</span>
        </Pressable>
        {ad.kind === 'image' ? <WholeCardImage src={ad.src} /> : <ComposedAd ad={ad} />}
      </div>
    </Editable>
  )
}

function WholeCardImage({ src }: { src: string }) {
  const href = useImageSrc(src || undefined)
  if (!href) return null
  return <img src={href} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-187 w-660 max-w-none object-cover" />
}

function ComposedAd({ ad }: { ad: Extract<AdCardContent, { kind: 'composed' }> }) {
  const art = useImageSrc(ad.art || undefined)
  return (
    <div className="pointer-events-none absolute inset-0">
      <p className="absolute top-29 left-57 truncate fs-23 leading-30 font-bold text-ink" style={{ right: u(TEXT_CLIP_RIGHT) }}>
        {ad.title}
      </p>
      {ad.notes.slice(0, NOTE_LINES.length).map((note, i) => (
        <p
          key={i}
          className="absolute left-58 overflow-hidden leading-17 text-ellipsis whitespace-pre text-[#939393]"
          // 두 줄의 크기가 0.5 다르게 재졌다(13.5 · 14). 같은 크기일 가능성이 높지만 잰 값대로 둔다
          style={{ top: u(NOTE_LINES[i].top), right: u(TEXT_CLIP_RIGHT), fontSize: u(NOTE_LINES[i].size) }}
        >
          {note}
        </p>
      ))}
      <div className="absolute top-115 left-58 flex gap-7.5 overflow-hidden" style={{ right: u(TEXT_CLIP_RIGHT) }}>
        {ad.tags.map((tag, i) => (
          <span key={i} className="h-39 shrink-0 r-4 bg-[#e7e7e7] px-9 fs-17 leading-39 whitespace-nowrap text-[#424242]">
            {tag}
          </span>
        ))}
      </div>
      {art && <img src={art} alt="" draggable={false} className="absolute top-13 left-385 h-161 w-218 max-w-none r-10 object-cover" />}
      <span className="absolute top-11 left-619 flex size-30 items-center justify-center rounded-full bg-white pt-3 fs-15.5 font-bold text-[#757575]">
        AD
      </span>
    </div>
  )
}

/** 글을 자르는 자리: 카드 안 x 375(그림 왼쪽 끝 385 − 10) → 카드 오른쪽 끝(660)에서 285 */
const TEXT_CLIP_RIGHT = 660 - 375

/** 작은 글 줄마다 줄 상자(높이 17) 윗변과 글자 크기. 윗변 = 잰 줄중심 − 8.5 */
const NOTE_LINES = [
  { top: 75.4 - 8.5, size: 13.5 },
  { top: 92.5 - 8.5, size: 14 },
]
