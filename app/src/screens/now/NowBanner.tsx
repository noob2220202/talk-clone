import { Editable } from '@/components/edit/Editable'
import { Pressable } from '@/components/ui/Pressable'
import { useImageSrc } from '@/data/images'
import { u } from '@/lib/u'
import type { NowBanner as NowBannerContent } from '@/screens/now/content'
import { EyebrowChevronIcon } from '@/screens/now/icons'
import { BANNER_GAP_TOP, BANNER_H } from '@/screens/now/metrics'
import { openBannerSheet } from '@/screens/now/sheets'

/*
 * 맨 위 광고 배너(#22 30,262,660,187, 바탕 #f3f3f3, 반지름 22 — 옛 now.jpg 에서 위 왼쪽 곡선을 원에 맞춘 값과 같은 상자).
 *   - AD 원: 649..678 × 273..302 흰색, "AD" 15.5 / 700 #757575 줄중심 288.4
 *   - 그림: 자리는 광고마다 다르다(내용의 imageBox — #22 435..634 × 286..424, 영상 3 f1367 413..610 × 294..417). 반지름 10(옛 now.jpg 의 같은 자리 그림에서 잰 값)
 *   - 글 묶음: 왼쪽 x 87(잉크 87~88), 줄들을 상자의 세로 가운데(355.5)에 모은다. 줄 사이 간격은 #22 와 영상 3 의 두 광고에서 잰
 *     줄중심이 모두 맞게 고른 값이다(잰 값 → 이 배치로 계산한 값):
 *       #22   머리줄 312.5(그림 299..325) · 제목 353.8 · 부제 392.6 → 312 · 353.25 · 393.25
 *       f3386 제목 337.5 · 부제 376.6                             → 337 · 377   (영상 ±2)
 *       f1367 제목 325.5 · 부제 363.1 · 작은 글 393                → 325 · 365 · 395
 *     머리줄 높이(18.5)는 그림(27)보다 작다 — 그림이 줄 밖으로 넘친다고 보아야 세 광고가 함께 맞는다(왜 그런지는 미확인).
 *   - 글자: 머리줄 17 / 400 #686868(그림 27 x 27 → 3 띄우고 글, 글 끝 → 꺾쇠 8), 제목 광고마다(내용의 titleSize — #22 27.5, #01·f3386·f1367 27) / 700 #191919,
 *     부제 22.5 / 400 #686868, 작은 글 14 / 400 #949494(f1367 잉크 높이 13, 옛 now.jpg 의 법적 문구 14 / #949494 와 같은 꼴).
 *   - 글이 길 때: 그림 앞 15 에서 "…" 로 자른다(기준에 긴 예가 없다 — 겹치지 않게만, 미확인).
 * 누르면: 기준에 누른 장면이 없다 → 눌림 표시만.
 */

/** 줄 높이와 줄 사이(위에서부터) */
const EYEBROW_H = 18.5
const TITLE_GAP = 14
const TITLE_H = 36
const SUBTITLE_GAP = 7
const SUBTITLE_H = 30
const NOTE_GAP = 6
const NOTE_H = 18

/** 배너 폭(30..690) */
const BANNER_W = 660
/** 글 묶음 왼쪽(87 - 30)과 오른쪽 끝(그림 앞 15) */
const TEXT_LEFT = 57
const TEXT_RIGHT_GAP = 15

export function NowBanner({ banner, hidden = false }: { banner: NowBannerContent; hidden?: boolean }) {
  const image = useImageSrc(banner.image || undefined)
  const icon = useImageSrc(banner.eyebrowIcon || undefined)
  const label = banner.title.trim() === '' ? '광고' : `광고: ${banner.title}`
  const box = banner.imageBox
  return (
    <div className="px-30" style={{ paddingTop: u(BANNER_GAP_TOP) }}>
      {/* 불러오는 중(플래그 nowAdPlaceholder)에는 자리만 비워 둔다: 영상 3 f1337~f1340 에서 배너 자리가 흰색이고 아래 줄은 제자리였다 */}
      {hidden ? (
        <div style={{ height: u(BANNER_H) }} />
      ) : (
        <Editable onEdit={openBannerSheet}>
          <div className="relative overflow-hidden r-22 bg-[#f3f3f3]" style={{ height: u(BANNER_H) }} data-testid="now-banner">
            <Pressable shape="rect" className="absolute inset-0">
              <span className="sr-only">{label}</span>
            </Pressable>
            <div
              className="pointer-events-none absolute inset-y-0 flex flex-col justify-center"
              style={{ left: u(TEXT_LEFT), right: u(Math.max(0, BANNER_W - box.left + TEXT_RIGHT_GAP)) }}
            >
              {(banner.eyebrow !== '' || icon) && (
                <div className="flex items-center whitespace-nowrap" style={{ height: u(EYEBROW_H) }}>
                  {icon && <img src={icon} alt="" draggable={false} className="block size-27 shrink-0" />}
                  {banner.eyebrow !== '' && (
                    <>
                      <span className={`min-w-0 truncate fs-17 text-[#686868] ${icon ? 'ml-3' : ''}`}>{banner.eyebrow}</span>
                      <span className="ml-6 flex">
                        <EyebrowChevronIcon />
                      </span>
                    </>
                  )}
                </div>
              )}
              <p
                className="truncate font-bold text-[#191919]"
                style={{ fontSize: u(banner.titleSize), lineHeight: u(TITLE_H), marginTop: banner.eyebrow !== '' || icon ? u(TITLE_GAP) : 0 }}
              >
                {banner.title}
              </p>
              {banner.subtitle !== '' && (
                <p className="truncate fs-22.5 text-[#686868]" style={{ lineHeight: u(SUBTITLE_H), marginTop: u(SUBTITLE_GAP) }}>
                  {banner.subtitle}
                </p>
              )}
              {banner.note !== '' && (
                <p className="truncate fs-14 text-[#949494]" style={{ lineHeight: u(NOTE_H), marginTop: u(NOTE_GAP) }}>
                  {banner.note}
                </p>
              )}
            </div>
            {/* 그림이 없으면(영상에만 있는 광고 그림 등) 같은 크기·모서리의 빈 자리 */}
            <span
              className="pointer-events-none absolute overflow-hidden r-10 bg-[#e6e6e6]"
              style={{ left: u(box.left), top: u(box.top), width: u(box.width), height: u(box.height) }}
              data-testid="now-banner-image"
            >
              {image && <img src={image} alt="" draggable={false} className="block size-full object-cover" />}
            </span>
            {/* 이 글꼴의 "AD" 는 상자 가운데보다 약 1.5 위에 그려진다(우리 캡처 잉크 281..292, 기준 283..293) → 위 여백 3 으로 1.5 내린다 */}
            <span className="pointer-events-none absolute top-11 right-11 flex size-30 items-center justify-center rounded-full bg-white pt-3 fs-15.5 font-bold text-[#757575]">
              AD
            </span>
          </div>
        </Editable>
      )}
    </div>
  )
}
