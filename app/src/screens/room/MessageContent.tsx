import type { ReactNode } from 'react'
import { Pressable } from '@/components/ui/Pressable'
import { useImageSrc } from '@/data/images'
import type { Message } from '@/data/types'
import { u } from '@/lib/u'
import { QuoteBubble, TextBubble } from '@/screens/room/Bubble'
import { useRoomArt } from '@/screens/room/art'
import { ROOM_LABEL } from '@/screens/room/content'
import { EMOTICONS, UNKNOWN_EMOTICON_BOX } from '@/screens/room/emoticons'
import { ReplyArrowIcon, ShareIcon } from '@/screens/room/icons'
import { bundleRows } from '@/screens/room/bundleLayout'
import { BUNDLE, GAP, PHOTO, REPLY } from '@/screens/room/metrics'
import type { Side } from '@/screens/room/rows'
import type { RoomTheme } from '@/screens/room/theme'

/** 사진·모르는 이모티콘 자리. 사진 자체는 개인정보라 옮기지 않고 회색 자리만 그린다(명세 4절) */
const PLACEHOLDER_FILL = '#d8dcdf'

/** 이모티콘: 말풍선 없이 그림만(1.2). 상자 크기는 이모티콘마다 emoticons.ts 에 */
export function EmoticonView({ name }: { name?: string }) {
  const art = name ? EMOTICONS[name] : undefined
  const box = art?.box ?? UNKNOWN_EMOTICON_BOX
  // 편집 모드에서 이 이모티콘 자리에 넣은 그림(art.ts). 넣은 그림이 있으면 기본 그림·자리표시 대신 그림 자리에 꽉 채운다
  const custom = useRoomArt(art ? name : undefined)
  return (
    <div data-testid="room-emoticon" className="relative shrink-0" style={{ width: u(box.w), height: u(box.h) }}>
      {art && custom ? (
        <img
          src={custom}
          alt="이모티콘"
          draggable={false}
          className="absolute max-w-none object-cover select-none r-20"
          style={{ left: u(art.art.x), top: u(art.art.y), width: u(art.art.w), height: u(art.art.h) }}
        />
      ) : art?.src ? (
        <img
          src={art.src}
          alt="이모티콘"
          draggable={false}
          className="absolute max-w-none select-none"
          style={{ left: u(art.art.x), top: u(art.art.y), width: u(art.art.w), height: u(art.art.h) }}
        />
      ) : art ? (
        // 선명한 기준 그림이 없는 이모티콘: 그림 자리만 회색(emoticons.ts)
        <div className="absolute r-20" style={{ left: u(art.art.x), top: u(art.art.y), width: u(art.art.w), height: u(art.art.h), backgroundColor: PLACEHOLDER_FILL }} />
      ) : (
        <div className="size-full r-20" style={{ backgroundColor: PLACEHOLDER_FILL }} />
      )}
    </div>
  )
}

/**
 * 사진(1.5): 폭 360, 높이는 사진 비율(720x1600 → 800), 반지름 20. 내 사진은 말풍선 끝보다 2 안쪽(오른쪽 700.5).
 * 비율은 PHOTO.minRatio~maxRatio 로 묶는다(정한 값 — 납작한 사진에서 공유 버튼과 시각이 겹치지 않게).
 * 크기를 모르면(사진 정보가 없거나 폭·높이가 0 이하) 기준 사진의 비율(PHOTO.defaultRatio, 360 x 800)로 그린다.
 * 공유 버튼은 사진 세로 가운데, 사진에서 30 떨어진 지름 56 원. 내 사진이면 왼쪽(영상), 상대 사진이면 오른쪽(자료 없음 → 좌우 반대로 둠).
 */
export function PhotoView({ image, side, theme }: { image?: { width: number; height: number; src?: string }; side: Side; theme: RoomTheme }) {
  // 사용자가 고른 사진('img:<id>', 편집 모드에서 보낸 사진)이면 그 그림. 없거나 읽는 중이면 회색 자리(예시 데이터는 늘 자리만 — 기준의 사진은 옮기지 않는다)
  const src = useImageSrc(image?.src)
  const known = image !== undefined && image.width > 0 && image.height > 0
  const ratio = known ? Math.min(PHOTO.maxRatio, Math.max(PHOTO.minRatio, image.height / image.width)) : PHOTO.defaultRatio
  const mine = side === 'me'
  const shareSide = mine ? 'right' : 'left'
  return (
    <div
      data-testid="room-photo"
      className="relative shrink-0"
      style={{ width: u(PHOTO.w), height: u(PHOTO.w * ratio), marginRight: mine ? u(PHOTO.mineInset) : undefined }}
    >
      {src ? (
        // 틀(폭 360 · 비율)에 꽉 차게 자른다. 사진 메시지의 잘림 방식은 기준에서 확인하지 못했다(사진이 개인정보라 자리만 그려 왔다)
        <img src={src} alt="" draggable={false} className="block size-full object-cover" style={{ borderRadius: u(PHOTO.radius) }} />
      ) : (
        <div className="size-full" style={{ borderRadius: u(PHOTO.radius), backgroundColor: PLACEHOLDER_FILL }} />
      )}
      <Pressable
        shape="circle"
        circleSize={PHOTO.shareSize}
        aria-label={ROOM_LABEL.share}
        data-testid="room-share"
        className="absolute top-1/2 size-56 -translate-y-1/2 rounded-full"
        style={{ [shareSide]: `calc(100% + ${u(PHOTO.shareGap)})`, backgroundColor: theme.shareButton, color: theme.appBarInk }}
      >
        <ShareIcon />
      </Pressable>
    </div>
  )
}

type PhotoInfo = { width: number; height: number; src?: string }

/** 묶음의 한 칸: 고른 사진이면 꽉 채워 자르고, 없으면 회색 자리 */
function BundleTile({ image, size }: { image: PhotoInfo; size: number }) {
  const src = useImageSrc(image.src)
  return src ? (
    <img src={src} alt="" draggable={false} className="block shrink-0 object-cover" style={{ width: u(size), height: u(size) }} />
  ) : (
    <div className="shrink-0" style={{ width: u(size), height: u(size), backgroundColor: PLACEHOLDER_FILL }} />
  )
}

/**
 * 사진 묶어보내기(여러 장 한 말풍선): 폭 450 격자, 줄마다 정사각 칸(bundleRows), 칸 사이 4, 바깥 모서리 20.
 * 공유 버튼은 낱장 사진(PhotoView)과 같은 자리(격자 세로 가운데, 30 떨어진 지름 56).
 */
export function PhotoBundleView({ images, side, theme }: { images: PhotoInfo[]; side: Side; theme: RoomTheme }) {
  const list = images.slice(0, BUNDLE.max)
  const mine = side === 'me'
  const shareSide = mine ? 'right' : 'left'
  const counts = bundleRows(list.length)
  const rows = counts.map((cols, r) => {
    const start = counts.slice(0, r).reduce((a, b) => a + b, 0)
    return { cols, row: list.slice(start, start + cols), start }
  })
  return (
    <div
      data-testid="room-photo-bundle"
      data-count={list.length}
      className="relative shrink-0"
      style={{ width: u(BUNDLE.w), marginRight: mine ? u(PHOTO.mineInset) : undefined }}
    >
      <div className="flex flex-col overflow-hidden" style={{ gap: u(BUNDLE.gap), borderRadius: u(BUNDLE.radius) }}>
        {rows.map(({ cols, row, start }) => {
          const size = (BUNDLE.w - BUNDLE.gap * (cols - 1)) / cols
          return (
            <div key={start} className="flex" style={{ gap: u(BUNDLE.gap) }}>
              {row.map((img, i) => (
                <BundleTile key={start + i} image={img} size={size} />
              ))}
            </div>
          )
        })}
      </div>
      <Pressable
        shape="circle"
        circleSize={PHOTO.shareSize}
        aria-label={ROOM_LABEL.share}
        data-testid="room-share"
        className="absolute top-1/2 size-56 -translate-y-1/2 rounded-full"
        style={{ [shareSide]: `calc(100% + ${u(PHOTO.shareGap)})`, backgroundColor: theme.shareButton, color: theme.appBarInk }}
      >
        <ShareIcon />
      </Pressable>
    </div>
  )
}

/** 답장 표시 동그라미(1.5): 노랑 지름 44, 안에 ↳. 답장으로 보낸 그림의 왼쪽 위에 걸친다 */
function ReplyBadge() {
  return (
    <div
      aria-hidden
      className="absolute size-44 rounded-full bg-[#efe10f] text-[#000000]"
      style={{ left: u(REPLY.badgeLeft), top: u(REPLY.badgeTop) }}
    >
      <ReplyArrowIcon />
    </div>
  )
}

type ContentProps = {
  message: Message
  side: Side
  /** 묶음의 첫 메시지(말풍선 꼬리) */
  tail: boolean
  theme: RoomTheme
}

/** 메시지 종류별 내용. 시각·공감 줄은 줄(MessageRowView)이 붙인다 */
export function MessageContent({ message, side, tail, theme }: ContentProps) {
  if (message.kind === 'text') {
    return <TextBubble text={message.text ?? ''} side={side} tail={tail} theme={theme} quote={message.replyTo} />
  }
  const media: ReactNode =
    message.kind === 'image' && message.images && message.images.length > 1 ? (
      <PhotoBundleView images={message.images} side={side} theme={theme} />
    ) : message.kind === 'image' ? (
      <PhotoView image={message.image} side={side} theme={theme} />
    ) : (
      <EmoticonView name={message.emoticon} />
    )
  if (!message.replyTo) return media
  // 답장으로 보낸 그림: 인용 말풍선 → (14) → 그림. 동그라미는 그림 상자의 왼쪽 위에 걸친다(video2@9.62)
  return (
    <div className={`flex flex-col ${side === 'me' ? 'items-end' : 'items-start'}`} style={{ gap: u(GAP.inGroup) }}>
      <QuoteBubble quote={message.replyTo} side={side} tail={tail} theme={theme} />
      <div className="relative">
        {media}
        <ReplyBadge />
      </div>
    </div>
  )
}
