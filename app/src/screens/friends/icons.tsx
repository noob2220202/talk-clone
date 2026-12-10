import { Editable } from '@/components/edit/Editable'
import { useEditMode } from '@/components/edit/editMode'
import { useImageSrc } from '@/data/images'
import { openTopbarGiftSheet } from '@/screens/friends/contentSheets'
import { isAssetSrc, TOPBAR_GIFT } from '@/screens/friends/content'

/*
 * 친구 탭에서만 쓰는 아이콘·그림. 공용 상단바 아이콘(검색·친구 추가·설정)은 @/components/icons/AppBarIcons.
 */

/**
 * 소식 보기 상단바의 "네모 안 +" (docs/spec/feed.md 6절, video1 t006).
 * 공용 아이콘과 같은 방식으로, 기준 화면에서 이 아이콘이 놓인 48x48 칸(가운데 x 512, y 104)을 viewBox 로 잡았다.
 *   네모: 잉크 494..533 x 85..124, 선 4 → 선 가운데 496..531, 모서리 반지름 약 8
 *   + : 가로 잉크 505..522 (y 104), 세로 잉크 96..112 (x 513.5), 선 4, 끝 둥금
 */
export function SquarePlusIcon() {
  return (
    <svg
      viewBox="488 80 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-48"
    >
      <rect x={496} y={87} width={35} height={35} rx={8} />
      <path d="M507 104 H520 M513.5 98 V110" />
    </svg>
  )
}

/**
 * 구역 머리줄 오른쪽의 접기 화살표(펼친 상태, 위로 꺾인 ^). friends.jpg 666..688 x 507..520, 색 #939393.
 * 22x14 상자. 꼭짓점이 머리줄 글자 줄중심보다 5 위, 양 끝이 4.2 아래에 오도록 상자를 줄중심에 맞춰 놓는다(겹쳐 보며 맞춤).
 * 선 굵기 3.25: friends.jpg 662..691 x 505..520 밝기를 칸마다 빼서 더한 값이 3 → 1286, 3.25 → 743, 3.5 → 1083 으로 가장 작다.
 */
export function ChevronUpIcon() {
  return (
    <svg viewBox="0 0 22 14" fill="none" aria-hidden="true" className="block h-14 w-22">
      <path d="M1.8 11.2 L11 1.9 L20.2 11.2" stroke="#939393" strokeWidth={3.25} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * 상단바의 셋째 그림(그림 자산, 내용은 content.ts). 다른 아이콘처럼 48x48 칸(564..612 x 80..128)에 넣는다.
 *   - 선물 상자: friends.jpg 571,82,37,46 에서 자른 그림 → 칸 안의 원래 자리(왼쪽 7, 위 2)에 원래 크기로.
 *   - 쿠폰: screenshots3 #01 564,80,48,48 → 칸을 그대로 채운다(그 밖의 자산 그림도 칸에 맞춰 넣는다).
 * 자른 그림에는 흰 바탕이 들어 있다.
 * mix-blend-multiply: 흰 바탕을 투명처럼 보이게 해서, 누를 때 뒤에 깔리는 회색 원이 그림 바탕에 가려지지 않게 한다.
 * 영상에서는 이 자리 그림이 때때로 바뀌지만(video1 t005 주황, t008 초록 · video3 f0895~f0909 선물 → 주황 쿠폰, f4416~f4571 쿠폰 색이 돌다
 * 선물로 — 프레임 표는 content.ts TOPBAR_GIFT·명세 friends.md 9.5) 무엇이 바뀌게 하는지 알 수 없어
 * 기본은 선물 상자 한 장이고, 쿠폰은 편집 시트의 단추로 넣는다(content.ts TOPBAR_COUPON_SRC).
 * src: 화면 내용(friends.topbarGift)의 그림. 편집에서 고른 사진은 48x48 칸 안에 다 들어가게(object-contain), 빈 글자면 빈 칸.
 * 편집 모드: 누르면 선물 그림 시트(누름을 칸에서 가로채므로 상단바 단추의 원래 동작은 일어나지 않는다).
 *   위치 지정된 그림은 칸의 점선보다 나중에 칠해져 고른 사진(꽉 찬 정사각)이 점선을 모두 덮었다 → 편집 모드에서만 칸을
 *   쌓임 맥락(isolate)으로 만들고 그림을 그 맨 아래(-z-1)로 내린다(AdBanner 와 같은 까닭). 평소 모드의 클래스는 예전 그대로다.
 */
export function TopbarGift({ src }: { src: string }) {
  const url = useImageSrc(src || undefined)
  const under = useEditMode() ? ' -z-1' : ''
  return (
    <Editable onEdit={openTopbarGiftSheet}>
      <span className={`relative block size-48${under ? ' isolate' : ''}`}>
        {url &&
          (src === TOPBAR_GIFT.src ? (
            <img src={url} alt="" draggable={false} className={`absolute top-2 left-7 h-46 w-37 max-w-none mix-blend-multiply${under}`} />
          ) : isAssetSrc(src) ? (
            <img src={url} alt="" draggable={false} className={`absolute inset-0 size-48 max-w-none object-contain mix-blend-multiply${under}`} />
          ) : (
            <img src={url} alt="" draggable={false} className={`absolute inset-0 size-48 max-w-none object-contain${under}`} />
          ))}
      </span>
    </Editable>
  )
}
