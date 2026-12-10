import { AnimatePresence, motion } from 'motion/react'
import { Pressable } from '@/components/ui/Pressable'
import { formatDateChip } from '@/lib/time'
import { u } from '@/lib/u'
import { ROOM_LABEL } from '@/screens/room/content'
import { ChevronDownIcon } from '@/screens/room/icons'
import { INDICATOR, SCROLL_DOWN } from '@/screens/room/metrics'
import type { RoomTheme } from '@/screens/room/theme'

type ScrollDownProps = {
  visible: boolean
  onPress: () => void
  /** 버튼 아래에 가려진 영역의 높이(CSS 길이) */
  bottomArea: string
  theme: RoomTheme
}

/**
 * 맨 아래로 버튼(1.3): 흰 원 70, 오른쪽 끝 700.5, 입력줄 위보다 16 위. 맨 아래가 아닐 때만 보인다.
 * 나타날 때: 작은 원에서 커진다(@9.58 없음 → @9.62 지름 약 50 → @9.65 꺾쇠 28/32 → @9.7 다 큼). 약 0.55 배에서 0.1초 동안 직선으로 맞췄다.
 * 사라질 때: 크기는 그대로 0.075초 동안 거의 일정하게 옅어진다(SCROLL_DOWN.hideS). 버튼을 눌렀을 때는 목록이 맨 아래에 닿은 뒤에야 옅어진다
 * (video2 실제 프레임: 22.369 닿음 → 22.403 0.95 → 22.438 0.51 → 22.470 0.03. 언제 숨길지는 MessageList 가 정한다).
 */
export function ScrollDownButton({ visible, onPress, bottomArea, theme }: ScrollDownProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="scroll-down"
          className="absolute z-10"
          style={{ right: u(SCROLL_DOWN.right), bottom: `calc(${bottomArea} + ${u(SCROLL_DOWN.gapAboveInput)})` }}
          initial={{ scale: SCROLL_DOWN.appearScale }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: SCROLL_DOWN.hideS, ease: 'linear' } }}
          transition={{ duration: SCROLL_DOWN.appearS, ease: 'linear' }}
        >
          <Pressable
            shape="circle"
            circleSize={SCROLL_DOWN.size}
            aria-label={ROOM_LABEL.scrollDown}
            data-testid="room-scroll-down"
            onClick={onPress}
            className="block size-70 rounded-full bg-[#ffffff]"
            style={{ color: theme.appBarInk }}
          >
            <ChevronDownIcon />
          </Pressable>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

type IndicatorProps = {
  /** 막대가 보이는지 · 날짜 칩이 보이는지(useScrollIndicator 가 정한다) */
  thumbVisible: boolean
  chipVisible: boolean
  /** 칩이 나타나는 모양: 손으로 굴렸을 때(hand) · 맨 아래로 버튼으로 내릴 때(auto). 기본 hand */
  chipAppear?: 'hand' | 'auto'
  /** 0 = 맨 위, 1 = 맨 아래 */
  progress: number
  /** 칩에 쓸 날짜(보고 있는 메시지의 시각) */
  date: number | undefined
  /** 막대가 움직이는 범위: 위 = 상단바 아래, 아래 = 입력줄 영역 위 */
  top: string
  bottomArea: string
}

/** 옅어질 때: 일정하게 0.25초(metrics INDICATOR.fadeOutS) */
const FADE_OUT = { opacity: 0, transition: { duration: INDICATOR.fadeOutS, ease: 'linear' as const } }
/** 잰 진하기 표([시각(초), 진하기])를 그대로 keyframes 로 — 표 사이는 직선 */
function fadeInFrom(table: readonly (readonly [number, number])[]) {
  const total = table[table.length - 1][0]
  return {
    opacity: table.map(([, o]) => o),
    transition: { duration: total, times: table.map(([t]) => t / total), ease: 'linear' as const },
  }
}
/** 칩이 나타날 때: 손으로 굴렸을 때 · 맨 아래로 버튼으로 내릴 때(metrics INDICATOR.chipFadeIn · autoChipFadeIn) */
const CHIP_FADE_IN = { hand: fadeInFrom(INDICATOR.chipFadeIn), auto: fadeInFrom(INDICATOR.autoChipFadeIn) }

/**
 * 스크롤하는 동안 보이는 막대와 날짜 칩(1.4).
 * - 막대: 폭 9, 길이 152.5, 화면 오른쪽 끝, 검정 약 35%. 움직이는 규칙은 자료가 모자라 미확인 → 스크롤 비율대로 상단바 아래 ~ 입력줄 위를 움직인다.
 *   나타날 때는 옅어지며 나오지 않고 그 프레임에 다 진하다(기준 손 스크롤 8.957 · 버튼 이동 22.120 의 첫 프레임).
 * - 칩: 높이 56, 반지름 28, 검정 약 61%, 흰 글자 24 / 500. 오른쪽 끝 = 막대 왼쪽 − 10, 세로 가운데 = 막대 세로 가운데.
 *   막대보다 늦게 잰 진하기 표대로 나타난다(손: 0.2초 뒤 0.19초 동안, 맨 아래로 버튼: 0.08초 뒤 0.27초 동안).
 * - 둘 다 사라질 때는 0.25초 동안 일정하게 옅어진다. 막대와 칩이 숨는 때가 다를 수 있어(버튼 이동) 따로 그린다.
 */
export function ScrollIndicator({ thumbVisible, chipVisible, chipAppear = 'hand', progress, date, top, bottomArea }: IndicatorProps) {
  const p = Math.min(1, Math.max(0, progress))
  const thumbTop = `calc((100% - ${u(INDICATOR.thumbH)}) * ${p})`
  return (
    <div aria-hidden className="pointer-events-none absolute right-0 left-0 z-10" style={{ top, bottom: bottomArea }}>
      <AnimatePresence>
        {thumbVisible && (
          <motion.div
            key="thumb"
            data-testid="room-scroll-thumb"
            className="absolute right-0 w-9 h-152.5"
            style={{ top: thumbTop, backgroundColor: 'rgba(0, 0, 0, 0.35)' }}
            initial={false}
            animate={{ opacity: 1 }}
            exit={FADE_OUT}
          />
        )}
        {chipVisible && date !== undefined && (
          <motion.div
            key="chip"
            data-testid="room-date-chip"
            className="absolute flex h-56 items-center rounded-full fs-24 leading-56 font-medium whitespace-nowrap text-[#ffffff]"
            style={{
              top: `calc(${thumbTop} + ${u((INDICATOR.thumbH - INDICATOR.chipH) / 2)})`,
              right: u(INDICATOR.thumbW + INDICATOR.chipGap),
              paddingLeft: u(INDICATOR.chipPadX),
              paddingRight: u(INDICATOR.chipPadX),
              backgroundColor: 'rgba(0, 0, 0, 0.61)',
            }}
            initial={{ opacity: 0 }}
            animate={CHIP_FADE_IN[chipAppear]}
            exit={FADE_OUT}
          >
            {formatDateChip(date)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
