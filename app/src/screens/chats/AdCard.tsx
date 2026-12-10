import type { CSSProperties } from 'react'
import { Editable } from '@/components/edit/Editable'
import { Pressable } from '@/components/ui/Pressable'
import { useImageSrc } from '@/data/images'
import { u } from '@/lib/u'
import { AD_LAYOUTS, EYEBROW_CHEVRON_GAP, EYEBROW_ICON, LINE_H, type AdLayout, type AdLine } from '@/screens/chats/adLayouts'
import { openAdCardSheet } from '@/screens/chats/adSheets'
import type { AdCard as AdCardContent } from '@/screens/chats/content'
import { AdEyebrowChevronIcon } from '@/screens/chats/icons'
import { AD_CARD_GAP_TOP } from '@/screens/chats/metrics'

/*
 * 본문 맨 위 광고 카드: chats.jpg 30,262,660,187, 바탕 #f3f3f3, 모서리 22, 테두리·그림자 없음(명세 1.1.3).
 * 카드 안의 글·그림 자리는 광고마다 다르다 → 짜임 표(adLayouts.ts, 광고마다 잰 값)를 읽어 그린다. 내용(글·그림)은 content.ts.
 *   - 어느 광고든 같은 것: 카드 상자, 오른쪽 위 AD(649,273 → 카드 안 619,11, 흰 원 30, "AD" 15.5u 굵게 #757575).
 *     기준에서 본 광고 아홉 개(chats.jpg 광고 A, 영상 1 의 C·D, 영상 3 의 여섯, 스크린샷 3 #01·#22 의 같은 꼴 광고) 모두 같은 자리에 있다.
 *     "AD" 글 잉크 y 283..293 → 원 가운데보다 1.5 아래라 위 여백 3.
 *   - 그림이 없으면(영상에만 있는 광고 그림, 편집에서 "지우기") 같은 크기·모서리의 빈 자리(#e9e9e9).
 *     빈 자리 색은 더보기 묶음이 영상 3 f2639(k063)의 아직 안 그려진 상품 칸에서 잰 색과 같게 했다(screens/more/ImageSlot.tsx — 채팅 탭에는
 *     그림만 늦게 뜨는 장면이 없다: k083·k117 은 카드 전체가 비었다가 한꺼번에 나타난다).
 * 누른 장면이 없다 → 눌림 표시만. 불러오는 중(플래그)에는 같은 자리를 비워 둔다(video1 t072, t080, 영상 3 k117).
 * 글이 길어지면 짜임의 textRight 에서 자른다: 제목·작은 글은 "…", 칩 줄은 넘친 칩을 가린다(기준에는 긴 예가 없다 — 겹치지 않게만).
 * 작은 글은 짜임에 잰 줄 수까지만 그린다(넘는 줄은 아래 줄과 겹친다).
 *
 * 편집: 내용은 화면 내용(content 표 'chats.adCard', 기본값 content.ts)이다. 편집 모드에서 누르면 광고 카드 시트(adSheets.ts — 모양(짜임) 고르기 포함).
 *   그림은 자산 경로 또는 편집에서 고른 사진('img:<id>', useImageSrc 로 풀어 그림). 비율이 달라도 자리를 꽉 채워 자른다
 *   (object-cover — 기본 그림은 자리와 크기가 같아 평소 모습 그대로: ad-a-art 218x161).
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
        {ad.kind === 'image' ? <WholeCardImage src={ad.src} /> : <ComposedAd ad={ad} layout={AD_LAYOUTS[ad.layout]} />}
        <span className="pointer-events-none absolute top-11 left-619 flex size-30 items-center justify-center rounded-full bg-white pt-3 fs-15.5 font-bold text-[#757575]">
          AD
        </span>
      </div>
    </Editable>
  )
}

/** 그림이 없는 자리의 색(위 주석) */
const SLOT_COLOR = '#e9e9e9'

function WholeCardImage({ src }: { src: string }) {
  const href = useImageSrc(src || undefined)
  if (!href) return null
  return <img src={href} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-187 w-660 max-w-none object-cover" />
}

/** 글 한 줄의 상자: 줄 가운데에 글자가 놓이므로 top = 가운데 − 줄 높이 / 2 */
function lineStyle(line: AdLine, lineHeight: number, textRight: number): CSSProperties {
  const h = line.lineHeight ?? lineHeight
  return { left: u(line.left), top: u(line.center - h / 2), right: u(CARD_W - textRight), fontSize: u(line.size), lineHeight: u(h) }
}

function ComposedAd({ ad, layout }: { ad: Extract<AdCardContent, { kind: 'composed' }>; layout: AdLayout }) {
  const { eyebrow, subtitle, tags, art, textRight } = layout
  return (
    <div className="pointer-events-none absolute inset-0">
      {eyebrow && ad.eyebrow !== '' && <Eyebrow text={ad.eyebrow} icon={ad.eyebrowIcon} line={eyebrow} textRight={textRight} />}
      <p className="absolute truncate font-bold text-ink" style={lineStyle(layout.title, LINE_H.title, textRight)}>
        {ad.title}
      </p>
      {subtitle && ad.subtitle !== '' && (
        <p className="absolute truncate text-[#686868]" style={lineStyle(subtitle, LINE_H.subtitle, textRight)}>
          {ad.subtitle}
        </p>
      )}
      {ad.notes.slice(0, layout.notes.length).map((note, i) => (
        <p key={i} className="absolute overflow-hidden text-ellipsis whitespace-pre text-[#939393]" style={lineStyle(layout.notes[i], LINE_H.note, textRight)}>
          {note}
        </p>
      ))}
      {tags && (
        <div className="absolute flex overflow-hidden" style={{ left: u(tags.left), top: u(tags.top), right: u(CARD_W - textRight), gap: u(tags.gap) }}>
          {ad.tags.map((tag, i) => (
            <span
              key={i}
              className="shrink-0 r-4 bg-[#e7e7e7] whitespace-nowrap text-[#424242]"
              style={{ height: u(tags.height), lineHeight: u(tags.height), fontSize: u(tags.size), paddingInline: u(tags.padX) }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}
      <Slot
        src={ad.art}
        style={{ left: u(art.left), top: u(art.top), width: u(art.width), height: u(art.height), borderRadius: u(art.radius) }}
      />
    </div>
  )
}

/**
 * 머리줄: 작은 그림(27 x 27, 모서리 3) + 회색 글(크기는 짜임 값 — ②④ 16.5) + 꺾쇠(영상 3 ②④). 같은 꼴이 선명한 스크린샷 3 #22 에서 잰 관계:
 * 그림 가운데가 글 줄 가운데보다 1 위(#22 그림 299..325 가운데 312, 글 줄중심 313.1), 글 잉크는 그림 오른쪽 끝 + 5, 글 끝 → 꺾쇠 8, 꺾쇠도 1 위(307..317).
 */
function Eyebrow({ text, icon, line, textRight }: { text: string; icon: string; line: NonNullable<AdLayout['eyebrow']>; textRight: number }) {
  return (
    <>
      <Slot
        src={icon}
        style={{
          left: u(line.icon.left),
          top: u(line.icon.top),
          width: u(EYEBROW_ICON.size),
          height: u(EYEBROW_ICON.size),
          borderRadius: u(EYEBROW_ICON.radius),
        }}
      />
      <p className="absolute flex items-center text-[#686868]" style={lineStyle(line, LINE_H.eyebrow, textRight)}>
        <span className="min-w-0 truncate">{text}</span>
        <span className="relative -top-1 flex" style={{ marginLeft: u(EYEBROW_CHEVRON_GAP) }}>
          <AdEyebrowChevronIcon />
        </span>
      </p>
    </>
  )
}

/** 그림 한 장 또는 그 자리의 빈 칸(같은 크기·모서리) */
function Slot({ src, style }: { src: string; style: CSSProperties }) {
  const href = useImageSrc(src || undefined)
  if (href) return <img src={href} alt="" draggable={false} className="absolute max-w-none object-cover" style={style} />
  return <span aria-hidden="true" className="absolute" style={{ ...style, backgroundColor: SLOT_COLOR }} data-testid="chats-ad-slot" />
}

/** 카드 폭(30..690) */
const CARD_W = 660
