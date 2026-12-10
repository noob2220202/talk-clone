import { Editable } from '@/components/edit/Editable'
import { Avatar } from '@/components/ui/Avatar'
import { ROOM_BADGE_MAX } from '@/components/ui/Badge'
import { Pressable } from '@/components/ui/Pressable'
import { useImageSrc } from '@/data/images'
import { formatListTime } from '@/lib/time'
import { u } from '@/lib/u'
import { isBuiltInPicture, type OpenChatRow as OpenChatRowContent } from '@/screens/now/content'
import { CrownCircleIcon, MuteIcon } from '@/screens/now/icons'
import {
  AVATAR_LEFT,
  AVATAR_SIZE,
  AVATAR_TOP,
  LINE_H,
  ROW_MIN_H,
  ROW_PAD_BOTTOM,
  ROW_PAD_TOP,
  SUB_INK,
  TEXT_LEFT,
  TEXT_RIGHT,
  TITLE_INK,
  TITLE_LINE_H,
  TITLE_LINE_H_WITH_COUNT,
} from '@/screens/now/metrics'

/*
 * 오픈채팅 목록 줄 하나(#22 1·2·4~7번 줄, 옛 video1 9~28번 줄). 줄 높이·글자 자리는 metrics.ts 의 규칙.
 * 아바타·시각·배지는 줄 윗변에 붙어 있어 줄이 길어져도 움직이지 않는다(#22 4번(145)·6번(128) 줄도 같은 자리).
 *
 *   - 시각: 22 / 400 #757575(#22 textfit "어제" 21.8 — 채팅 탭과 같은 크기), 줄중심 T+38.7, 잉크 오른쪽 끝 687~688.
 *     잉크 윗변·아랫변이 #22 여섯 줄 모두 T+28 · T+47 로 기준과 같다(22.5 로 그렸을 때는 잉크가 T+27 — 줄이 0.5 위였던 4~6번 줄은 T+26 — 에서 시작해 1~2 위였다, 검수 2026-12-11).
 *     "11월 21일" 처럼 숫자가 든 표기는 우리 글자가 7 넓다(잉크 600..687 / 기준 607..687 — 숫자 글꼴 차이, 오른쪽 끝은 같다).
 *   - 안 읽은 수: 지름 35, 643.5..689.5 × T+59.5..T+94.5(#22 6번 줄 "11": 1162.5..1197.5, 폭 46) — 공용 Badge 와 같은 꼴(21 굵게, 300+)이지만
 *     좌우 여백 11(공용 Badge 의 11.5 로는 폭 47.1 — 642.4 에서 시작해 기준보다 1 넓었다. 여백 11 로 643.4..689.5).
 *     숫자 잉크는 우리 글꼴이 굵어 1~2 넓다(줄기 657..661 · 669..673 / 기준 659..662 · 671..673 — 글꼴 차이)
 *   - 새 글 "N": 같은 자리의 빨간 원 + 흰 굵은 N(video1 t113 9번 줄 654..689 × 405..440, ±2). N 잉크 높이 약 18 → 25u 굵게(±2)
 *   - 흐린 줄(dimmed): 시각만 빼고 불투명도 0.34(video1 t113 16번 줄의 제목 #adadad · 미리보기 #d2d2d2 를 흰 바탕 위 0.35 · 0.33 으로 푼 값)
 *
 * 누르면: 줄 전체 바탕이 #f5f5f5(video1 116.05~116.35, ±2) → 들어갈 방(openId)이 있으면 그 방으로. 없으면 눌림 표시만(기준에 그 방 화면이 없다).
 * 편집 모드: 줄은 평소처럼 누르고, 오른쪽 연필(Editable badge)로 줄 시트를 연다(채팅 탭 줄과 같은 규칙, EDITING 1절 "누름 규칙").
 */

/** 시각 줄 상자: 줄중심 T+38.7, 줄 높이 30 → 위 T+23.7(잉크 T+28..T+47) */
const TIME_TOP = 38.7 - 15
/** 배지 위: T+59.5 */
const BADGE_TOP = 59.5
/** 흐린 줄의 불투명도(위 주석) */
const DIM_OPACITY = 0.34
/**
 * 이모티콘 미리보기 줄(5·6번 줄): 높이 56, 그림 칸 42 x 42 — 줄 위 + 5.75, 글자 칸 왼쪽 + 1(#22 5번 줄 그림 잉크 145..185 × 1046..1080 을 담는 칸).
 * 그림은 자른 자리(5번 T+61 · 6번 T+66)에 그대로 놓여야 한다. 줄 규칙으로 이모티콘 줄 윗변이 5번 T+55.5 · 6번 T+60 이라
 * + 5.75 → T+61.25 · T+65.75 — 브라우저가 그림을 정수 화소에 놓아(가까운 쪽) T+61 · T+66. (+ 5.25 로는 6번이 T+65 로 기준보다 1 위였다)
 */
const STICKER_LINE_H = 56
const STICKER = { size: 42, top: 5.75, left: 1 }
/** 그림 칸 → 글 상자: 글 잉크 197~198 → 상자 196 */
const STICKER_TEXT_GAP = 10

type OpenChatRowProps = {
  row: OpenChatRowContent
  /** 앱 시계의 지금(시각 표기용) */
  now: number
  onEnter: (openId: string) => void
  onEdit: (row: OpenChatRowContent) => void
}

export function OpenChatRow({ row, now, onEnter, onEdit }: OpenChatRowProps) {
  const dim = row.dimmed ? DIM_OPACITY : undefined
  return (
    <Editable mode="badge" label="오픈채팅 줄" testId={`now-row-edit-${row.id}`} onEdit={() => onEdit(row)}>
      <div className="relative" data-testid={`now-row-${row.openId || row.id}`}>
        <Pressable shape="rect" pressColor="#f5f5f5" className="absolute inset-0" onClick={row.openId ? () => onEnter(row.openId) : undefined}>
          <span className="sr-only">{row.title}</span>
        </Pressable>
        <div
          className="pointer-events-none relative flex flex-col justify-center"
          style={{
            minHeight: u(ROW_MIN_H),
            paddingTop: u(ROW_PAD_TOP),
            paddingBottom: u(ROW_PAD_BOTTOM),
            paddingLeft: u(TEXT_LEFT),
            paddingRight: u(720 - TEXT_RIGHT),
            opacity: dim,
          }}
        >
          <TitleLine row={row} />
          {row.sticker ? <StickerPreview src={row.sticker} text={row.preview} /> : <Preview text={row.preview} />}
        </div>
        <span className="pointer-events-none absolute" style={{ left: u(AVATAR_LEFT), top: u(AVATAR_TOP), opacity: dim }}>
          <Avatar spec={row.avatar} size={AVATAR_SIZE} rim={!(row.avatar.kind === 'image' && isBuiltInPicture(row.avatar.src))} className="block" />
        </span>
        <span className="pointer-events-none absolute right-29.5 fs-22 leading-30 whitespace-nowrap" style={{ top: u(TIME_TOP), color: SUB_INK }}>
          {formatListTime(row.at, now)}
        </span>
        {row.fresh ? (
          <span
            className="pointer-events-none absolute right-30.5 flex size-35 items-center justify-center rounded-full bg-badge fs-25 leading-none font-bold text-white"
            style={{ top: u(BADGE_TOP) }}
            data-testid="now-row-fresh"
          >
            N
          </span>
        ) : (
          row.unread > 0 && (
            <span
              className="pointer-events-none absolute right-30.5 flex h-35 min-w-35 items-center justify-center rounded-full bg-badge px-11 fs-21 leading-none font-bold text-white"
              style={{ top: u(BADGE_TOP) }}
              data-testid="now-row-unread"
            >
              {row.unread > ROOM_BADGE_MAX ? `${ROOM_BADGE_MAX}+` : row.unread}
            </span>
          )
        )}
      </div>
    </Editable>
  )
}

/**
 * 제목 줄: [왕관 원] 제목 [인원 수] [알림 끔]. 높이 40(인원 수가 있으면 45 — metrics.ts).
 *   - 제목 29.5 / 500 #181818. 넘치면 끝을 "…" 로 자르고 인원 수·알림 끔은 그 뒤에 남는다(video1 t113 16번 줄).
 *   - 왕관 원 143..172, 제목 잉크 182 부터(#22 7번 줄) → 원 뒤 8.
 *   - 인원 수 30 / 400 #757575(#22 textfit "39" 30.5, "1" 30.0): 제목 잉크 끝 → 숫자 잉크 시작 11(#22 6번 줄 344 → 355) → 상자 사이 9.
 *   - 알림 끔: 인원 수 잉크 끝 → 종 잉크 시작 20(video1 t113 16번 줄 537 → 557, ±2). 그림은 채팅 탭과 같은 모양(icons.tsx MuteIcon). 채팅 탭은 잉크 사이 11 을 상자 사이 10 으로 두었다 → 19.
 */
function TitleLine({ row }: { row: OpenChatRowContent }) {
  const hasCount = row.memberCount > 0
  return (
    <div className="flex min-w-0 items-center" style={{ height: u(hasCount ? TITLE_LINE_H_WITH_COUNT : TITLE_LINE_H) }}>
      {row.host && <CrownCircleIcon className="mr-8" />}
      <span className="min-w-0 truncate fs-29.5 leading-39 font-medium" style={{ color: TITLE_INK }}>
        {row.title}
      </span>
      {hasCount && (
        <span className="ml-9 shrink-0 fs-30 leading-39" style={{ color: SUB_INK }}>
          {row.memberCount}
        </span>
      )}
      {row.muted && <MuteIcon className="ml-19 shrink-0 text-[#939395]" />}
    </div>
  )
}

/**
 * 미리보기: 25 / 400 #757575, 줄 높이 39, 최대 2줄 — 넘치면 둘째 줄 끝 "…"(#22 4번 줄). 한글도 낱말 단위로 넘긴다.
 * 채팅 탭의 미리보기와 같은 꼴이라 같은 방법(CSS line-clamp, break-keep)으로 그린다(docs/spec/chats.md 2.3 "만든 법").
 * 빈 글이어도 한 줄 높이를 둔다(metrics.ts — 미리보기 없는 줄의 제목 자리).
 */
function Preview({ text }: { text: string }) {
  return (
    <p
      className="line-clamp-2 fs-25 whitespace-pre-wrap break-keep wrap-anywhere"
      style={{ lineHeight: u(LINE_H), minHeight: u(LINE_H), color: SUB_INK }}
    >
      {text}
    </p>
  )
}

/**
 * 이모티콘 그림 + 글 한 줄(#22 5·6번 줄). 글은 줄 위 + 2 에서 시작하는 39 줄.
 * 잰 줄중심(textfit): 5번 T+76.8(옛 now.jpg 같은 자리), 6번 T+81.9. 줄 규칙(metrics.ts)으로 이모티콘 줄 윗변이 5번 T+55.5 · 6번 T+60 이라
 * 글 줄중심은 T+77 · T+81.5(기준과 0.2 · 0.4). 그림 칸 자리는 위 STICKER 주석.
 */
function StickerPreview({ src, text }: { src: string; text: string }) {
  const href = useImageSrc(src)
  return (
    <div className="flex items-start" style={{ height: u(STICKER_LINE_H) }}>
      <span className="shrink-0" style={{ marginTop: u(STICKER.top), marginLeft: u(STICKER.left), width: u(STICKER.size), height: u(STICKER.size) }}>
        {href && <img src={href} alt="" draggable={false} className="block size-full object-contain" />}
      </span>
      <span className="mt-2 min-w-0 truncate fs-25" style={{ marginLeft: u(STICKER_TEXT_GAP), lineHeight: u(LINE_H), color: SUB_INK }}>
        {text}
      </span>
    </div>
  )
}
