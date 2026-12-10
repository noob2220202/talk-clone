import { useMemo, useState } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useContent } from '@/data/content'
import { u } from '@/lib/u'
import { EMOJI_CONTENT_KEY, EMOJI_DEFAULT, sanitizeEmoji } from '@/screens/room-extras/content'
import { ShopIcon } from '@/screens/room-extras/emojiIcons'
import { DiscoverTab, EmoticonTab, MiniTab, SearchTab } from '@/screens/room-extras/emojiTabs'
import { FRAME_S, PAGE_U, pagerMotion } from '@/screens/room-extras/pagerMotion'

/*
 * 이모티콘 패널(video2 E1~E4: @24.3 이모티콘 · @29.0 검색 · @26.5 미니 · @27.4 발견). 선명한 스크린샷이 없어 값은 영상에서 잰 것(±2u).
 * 방(room 담당)이 화면 아래 672.5 높이 자리를 만들고 입력줄을 그 위로 올린다. 패널은 그 자리를 꽉 채운다
 * (패널 윗변 = 입력줄 윗변 + 108, 열 때 입력줄 1464·1042·841·820 — 움직임은 방 담당).
 * 좌표는 모두 패널 윗변(화면 y 927.5) 기준 u.
 *   바탕 #fdfdfd, 위 모서리 약 20 · 손잡이 (326, 16.5) 67x6 #9b9b9b
 *   탭 알약 93.5..627.5 x 44.75..110.75(화면 972.3..1038.5, 밝기 반값) #eeeeee · 고른 탭 흰 알약 131.9 x 60(안쪽 3.25 띄움),
 *   흰 알약 왼쪽 96.5(검색 @29.0)·228(이모티콘 @24.3)·360(미니 @26.5)·492(발견 @27.4) = 96.75 + 131.875 × 번호
 *   글자 크기 21.5 가운데 x 163/294/425.5/557.5(잉크), 줄 가운데 78
 *   고른 글자 #111111, 나머지 #8b8b8b · 발견 빨간 점 581,64.5 지름 9 #ee4508(발견을 한 번 열면 사라짐)
 *   가게 아이콘: 화면 (655, 985) 42 칸에 그림(emojiIcons.tsx ShopIcon)
 * 탭 바꿈(video2 원본 프레임 네 번 — 이모티콘→검색 @24.59 · 검색→미니 @25.53 · 미니→발견 @26.88 · 발견→검색 @27.95, 명세 3.2절):
 *   글자 색은 흰 알약이 움직이기 한 프레임 앞에서 한 번에 바뀐다.
 *   흰 알약: 0.2초, 곡선 0.5 − cos(πt)/2. 거리(1·2·3칸)와 상관없이 같은 길이. 맞춤값, 네 번 함께 오차 1.05u.
 *   내용: 네 쪽이 720 간격으로 나란한 띠가 옆으로 밀린다(3칸이면 가운데 두 쪽이 지나간다). 알약보다 한 프레임 늦게 시작하고
 *   움직임은 pagerMotion.ts(1쪽 0.18초 · 2쪽 0.36초 · 3쪽 0.41초). 맞춤값, 오차 2.85u.
 * 패널 안의 단추(묶음·키워드·칩·광고 등)는 결과 화면이 기준에 없어 눌러도 아무 일 없다. 손잡이 끌기·내용 옆으로 밀기도 미확인이라 없다.
 */

export type EmojiTab = 'search' | 'emoticon' | 'mini' | 'discover'

type EmojiPanelProps = { open: boolean; onClose: () => void; roomId: string }

const TABS: { id: EmojiTab; label: string; center: number }[] = [
  { id: 'search', label: '검색', center: 163 },
  { id: 'emoticon', label: '이모티콘', center: 294 },
  { id: 'mini', label: '미니', center: 425.5 },
  { id: 'discover', label: '발견', center: 557.5 },
]
/** 고른 탭 흰 알약: 폭, 첫 칸 왼쪽(u) */
const PILL_W = 131.875
const PILL_LEFT0 = 96.75
/** 흰 알약 움직임(맞춤값) */
const PILL_SWITCH = { duration: 0.2, ease: (p: number) => 0.5 - Math.cos(Math.PI * p) / 2 }
const START_TAB: EmojiTab = 'emoticon'

export function EmojiPanel({ open, roomId }: EmojiPanelProps) {
  const [tab, setTab] = useState<EmojiTab>(START_TAB)
  const [seenDiscover, setSeenDiscover] = useState(false)
  const raw = useContent(EMOJI_CONTENT_KEY, EMOJI_DEFAULT)
  const content = useMemo(() => sanitizeEmoji(raw), [raw])
  // 네 쪽은 내용이 바뀔 때만 다시 그린다(탭을 바꿀 때는 감싼 칸의 inert 만 바뀐다)
  const pages = useMemo(
    () => ({
      search: <SearchTab content={content} />,
      emoticon: <EmoticonTab content={content} />,
      mini: <MiniTab content={content} />,
      discover: <DiscoverTab content={content} />,
    }),
    [content],
  )
  const startIndex = TABS.findIndex((t) => t.id === START_TAB)
  /** 흰 알약 왼쪽(u) */
  const pillLeft = useMotionValue(PILL_LEFT0 + PILL_W * startIndex)
  const pillX = useTransform(pillLeft, (v) => `${(v / PILL_W) * 100}%`)
  /** 내용 띠가 왼쪽으로 밀린 양(u). 쪽 i 가 보이면 i × 720 */
  const offset = useMotionValue(startIndex * PAGE_U)
  const stripX = useTransform(offset, (v) => `${(-v / PAGE_U) * 100}%`)
  if (!open) return null

  const select = (next: EmojiTab) => {
    if (next === tab) return
    const to = TABS.findIndex((t) => t.id === next)
    setTab(next)
    if (next === 'discover') setSeenDiscover(true)
    // 누른 자리에서 바로: 알약이 먼저, 내용은 한 프레임 뒤(잰 순서)
    animate(pillLeft, PILL_LEFT0 + PILL_W * to, PILL_SWITCH)
    const m = pagerMotion(offset.get(), to * PAGE_U)
    animate(offset, m.keyframes, { duration: m.duration, times: m.times, ease: m.ease, delay: FRAME_S })
  }

  return (
    <div
      className="relative size-full overflow-hidden bg-[#fdfdfd]"
      style={{ borderTopLeftRadius: u(20), borderTopRightRadius: u(20) }}
      data-testid="room-extras-emoji-panel"
      data-room-id={roomId}
    >
      <div className="absolute top-16.5 left-326 h-6 w-67 r-3 bg-[#9b9b9b]" aria-hidden />
      <div className="absolute top-44.75 left-93.5 h-66 w-534 r-33 bg-[#eeeeee]" aria-hidden />
      <motion.div
        className="absolute top-47.75 left-0 h-60 r-30 bg-white"
        style={{ width: u(PILL_W), x: pillX }}
        aria-hidden
      />
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          className={`absolute top-45 flex h-65 w-130 items-center justify-center fs-21.5 ${t.id === tab ? 'text-[#111111]' : 'text-[#8b8b8b]'}`}
          style={{ left: u(t.center - 65) }}
          onClick={() => select(t.id)}
          aria-pressed={t.id === tab}
          data-testid={`room-extras-emoji-tab-${t.id}`}
        >
          {t.label}
        </button>
      ))}
      {content.discoverDot && !seenDiscover && <span className="absolute top-64.5 left-581 size-9 rounded-full bg-[#ee4508]" aria-hidden />}
      <span className="absolute top-57.5 left-655" aria-label="이모티콘샵" role="img">
        <ShopIcon />
      </span>
      <div className="absolute inset-x-0 top-110 bottom-0 overflow-hidden">
        <motion.div className="absolute inset-0" style={{ x: stripX }}>
          {TABS.map((t, i) => (
            <div
              key={t.id}
              className="absolute inset-y-0 w-full"
              style={{ left: `${i * 100}%` }}
              inert={t.id !== tab}
              aria-hidden={t.id !== tab}
              data-testid={`room-extras-emoji-page-${t.id}`}
            >
              {pages[t.id]}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}
