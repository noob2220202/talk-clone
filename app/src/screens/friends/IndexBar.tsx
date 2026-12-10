import { type CSSProperties, type PointerEvent, type RefObject, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { animate, AnimatePresence, motion } from 'motion/react'
import { getUnitPx } from '@/app/unit'
import { useTabOverlayRoot, useTabScroller, useTabScrollTo } from '@/components/chrome/tabScroller'
import { u } from '@/lib/u'
import {
  FIRST_LABEL_CENTER,
  LABEL_PITCH,
  LABELS,
  fingerPosAt,
  firstRowOfLabels,
  heldLabelFromFlag,
  indexBarPinnedByFlag,
  isAboveFirstLabel,
  labelIndexAt,
  neighborOpacity,
} from '@/screens/friends/indexLabels'
import { INDEX_JUMP_ROW_TOP, ROW_H } from '@/screens/friends/metrics'
import { useRecentScroll } from '@/screens/friends/useRecentScroll'

/*
 * 친구 목록 오른쪽의 색인 막대와, 끄는 동안 화면 가운데 뜨는 글자 풍선.
 * 근거: docs/spec/friends.md 1.D, 3절. 숫자는 video1 프레임(영상이라 ±2).
 *
 * 화면에 붙어 있다(목록과 함께 움직이지 않음) → 스크롤 요소 바깥, TabScreen 의 "본문 위에 떠 있는 것" 자리
 * (useTabOverlayRoot, docs/api/chrome.md)에 포털로 그린다. 목록 ref 가 필요해 TabScreen 의 overlay 속성 대신 이것을 쓴다.
 *
 * 보이는 때(원래 프레임 9.4~13.4초, 19.2~20.0초에서 잼):
 *   - 목록이 스크롤되면 나타난다(0.2초 동안 서서히, 9.60 → 9.83초).
 *   - 스크롤이 멈추고 약 0.5초 지나면 0.2초 동안 사라진다(12.43초 멈춤 → 12.95~13.17초 사라짐, 19.25초 맨 위 도착 → 19.75~19.93초).
 *   - 누르고 끄는 동안은 계속 보인다.
 * 끄는 동안(t014~t018):
 *   - 손가락 아래 글자가 1.5배로 커지고 진해진다(#727272). 이웃 글자는 손가락에 가까울수록 옅다: 손가락과 글자 가운데의 거리(연속값)로
 *     진하기를 정한다(indexLabels.ts neighborOpacity — 60fps 에서 잼. 칸 가운데를 누르면 ±1 약 0.1, ±2 약 0.3, ±3 약 0.6).
 *     (배율: 같은 프레임의 보통 글자 잉크 15x12 → 끈 글자 21~24 x 17~21. 영상 번짐이 양쪽에 같이 들어가 있어 같은 프레임끼리 견줬다)
 *   - 목록이 그 글자의 첫 친구로 바로 옮겨진다(가는 동안의 움직임 없음). 그 줄의 아바타가 화면 y 22 에 온다.
 *   - 화면 가운데 300,674 에 120x120 풍선(반지름 18)이 뜨고 그 글자를 크게(72u) 보여 준다.
 *     나타날 때 약 0.08초(14.72 → 14.81초), 손을 떼면 약 0.2초 동안 사라진다(19.28 → 19.49초).
 *   - ㄱ 칸보다 위(막대 위 끝 쪽)로 끌어 올리면 목록이 맨 위로 간다. 이때는 바로 옮기지 않고 약 0.23초 동안 미끄러지며,
 *     풍선은 "ㄱ" 그대로 떠 있다(60fps 프레임: 18.93초 ㄱ 첫 줄이 맨 위 → 18.963초 이미 약 390 내려옴 → 19.0초 "친구" 머리줄
 *     → 19.063초 생일 줄 → 19.13초 배너 → 약 19.16초 맨 위. 처음에 많이 가고 끝에 느려진다. docs/spec/friends.md 3절).
 */

/**
 * 막대 자리(화면 좌표): screenshots3 #03 가운데 세로줄(x 686)에서 화소 y 315..1402(높이 1088), x 671..700.
 * 영상(video1 t010 · t012 · t016, ±2)은 위 끝 316 이었다 — 2026-12-11 #03 을 따라 1 올렸다.
 * 글자는 막대 위 끝에서 잰 자리(indexLabels.ts FIRST_LABEL_CENTER)라 같이 1 늘려, 화면에서 글자 · 끄는 칸 자리는 그대로다
 * (#03 과 같은 잉크: ㄱ 359..369, # 1345..1359 — 캡처 1344..1359).
 */
const BAR = { left: 671, top: 315, width: 30, height: 1088 }
/** 막대 바탕: screenshots3 #03 막대 면 #f6f6f6(93.8%). 전에는 영상(t010·t013·t016) 어림값 #f7f7f7 */
const BAR_COLOR = '#f6f6f6'
/**
 * 글자 색: screenshots3 #03 의 19글자(676,320,22,760) — 막대 바탕 다음으로 많은 색 #767676, 가장 어두운 색 #757575.
 * 전에는 영상(t010·t011·t013) 19글자의 가장 어두운 색 가운데값 #7f7f7f 였다(가는 획이 영상에서 옅게 나온 값).
 */
const LETTER_COLOR = '#767676'
/** 끄는 중 손가락 아래 글자(video1 t016, 영상 값. 끄는 장면의 스크린샷은 없다) */
const ACTIVE_COLOR = '#727272'
const ACTIVE_SCALE = 1.5
/**
 * 끄는 중 손가락 아래 글자는 제자리보다 4 위로 올라가 있다. 네 프레임에서 같다(잉크 가운데 y, 평소 t012 → 끄는 중):
 * ㅎ 1078 → 1074(t014), ㅌ 969 → 964.5(t015), ㅇ 748.5 → 744.5(t016), ㄴ 419.5 → 415.5(t017).
 */
const ACTIVE_LIFT = 4
/** 스크롤이 멈춘 뒤 막대가 사라지기 시작할 때까지(ms) */
const HIDE_DELAY_MS = 500
/** 막대가 나타나고 사라지는 시간(초) */
const BAR_FADE = 0.2

/** 풍선(화면 가운데, 끈 글자와 상관없이 같은 자리). 글자는 가운데보다 2.5 아래(잉크 가운데 y 733.5, 겹쳐 보며 맞춤) */
const BUBBLE = { left: 300, top: 674, size: 120 }
const BUBBLE_IN = 0.08
const BUBBLE_OUT = 0.2
/**
 * ㄱ 칸 위로 끌었을 때 맨 위로 가는 움직임. 시간은 60fps 프레임에서 잰 값(18.93 → 약 19.16초).
 * 곡선은 맞추지 않았다: 첫 프레임(0.033초, 시간의 14%)에 전체의 약 4분의 1을 가는 "처음 빠르고 끝이 느린" 모양만 보고
 * motion 의 기본 easeOut(cubic-bezier(0, 0, 0.58, 1))을 골랐다(정한 값).
 */
const TO_TOP = { duration: 0.23, ease: 'easeOut' } as const

/** active: 손가락 아래 글자 번호, finger: 손가락 자리(글자 번호 단위의 연속값, fingerPosAt) */
function letterStyle(i: number, active: number | null, finger: number): CSSProperties {
  if (active === null) return { color: LETTER_COLOR }
  if (i === active)
    return {
      color: ACTIVE_COLOR,
      transform: `translateY(${u(-ACTIVE_LIFT)}) scale(${ACTIVE_SCALE})`,
    }
  return {
    color: LETTER_COLOR,
    opacity: neighborOpacity(Math.abs(i - finger)),
  }
}

type IndexBarProps = {
  /** 목록과 같은 순서(가나다순)의 이름들 */
  names: readonly string[]
  /** 가상화 목록을 감싼 요소. 줄 위치를 셀 때 기준으로 쓴다 */
  listRef: RefObject<HTMLElement | null>
}

export function IndexBar({ names, listRef }: IndexBarProps) {
  const scroller = useTabScroller()
  const scrollTabTo = useTabScrollTo()
  const host = useTabOverlayRoot()
  // 지금 누르고 있는 글자 번호(없으면 null). 검사용 플래그로 처음부터 누른 상태를 만들 수 있다.
  const [active, setActive] = useState<number | null>(heldLabelFromFlag)
  // 손가락 자리(글자 번호 단위의 연속값). 플래그로 누른 상태는 그 글자 가운데
  const [finger, setFinger] = useState<number>(() => heldLabelFromFlag() ?? 0)
  // 손가락이 ㄱ 칸보다 위에 있는지(그때 active 는 ㄱ 이고, 목록은 ㄱ 첫 줄이 아니라 맨 위로 간다)
  const [aboveFirst, setAboveFirst] = useState(false)
  // 맨 위로 미끄러지는 움직임(손을 떼도 끝까지 간다. 다른 글자를 누르면 멈춘다)
  const toTop = useRef<{ stop: () => void } | null>(null)
  useEffect(() => () => toTop.current?.stop(), [])
  const [pinned] = useState(indexBarPinnedByFlag)
  const scrolledRecently = useRecentScroll(scroller, HIDE_DELAY_MS)
  const visible = pinned || active !== null || scrolledRecently

  const firstRows = useMemo(() => firstRowOfLabels(names), [names])

  // 누른 글자가 바뀌면 그 글자의 첫 친구 줄을 화면 위(줄 윗변 y 5.5)로 옮긴다. ㄱ 칸보다 위면 목록 맨 위로 미끄러진다.
  useEffect(() => {
    if (active === null || !scroller || names.length === 0) return
    toTop.current?.stop()
    toTop.current = null
    if (aboveFirst) {
      toTop.current = animate(scroller.scrollTop, 0, {
        ...TO_TOP,
        onUpdate: (top) => {
          scroller.scrollTop = top
        },
      })
      return
    }
    const row = firstRows[active]
    let frame = 0
    let tries = 0
    const jump = () => {
      const list = listRef.current
      if (!list) return
      const unit = getUnitPx()
      // 스크롤 내용 맨 위에서 목록 맨 위까지의 거리(px)
      const listTop = list.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
      const target = listTop + (row * ROW_H - INDEX_JUMP_ROW_TOP) * unit
      // 머리 영역은 숨은 만큼 그대로 둔다(useTabScrollTo — 기준 t014~t017). 맨 위로 미끄러질 때(위)는 scrollTop 을 바로 바꿔 내려오게 둔다(t018)
      scrollTabTo(scroller, target)
      // 막 그려진 직후에는 목록 높이가 아직 다 잡히지 않아 끝까지 못 갈 수 있다 → 다음 프레임에 다시
      if (Math.abs(scroller.scrollTop - target) > 1 && ++tries < 30) frame = requestAnimationFrame(jump)
    }
    jump()
    return () => cancelAnimationFrame(frame)
  }, [active, aboveFirst, firstRows, scroller, scrollTabTo, names.length, listRef])

  if (!host || names.length === 0) return null

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const y = (e.clientY - rect.top) / getUnitPx()
    setAboveFirst(isAboveFirstLabel(y))
    setFinger(fingerPosAt(y))
    setActive(labelIndexAt(y))
  }
  const release = () => {
    setActive(null)
    setAboveFirst(false)
  }

  return createPortal(
    <>
      <motion.div
        data-testid="friends-index-bar"
        role="slider"
        aria-label="이름 색인"
        aria-valuemin={0}
        aria-valuemax={LABELS.length - 1}
        aria-valuenow={active ?? 0}
        aria-valuetext={active === null ? undefined : LABELS[active]}
        className={`absolute z-5 touch-none rounded-full select-none ${visible ? '' : 'pointer-events-none'}`}
        style={{
          left: u(BAR.left),
          top: u(BAR.top),
          width: u(BAR.width),
          height: u(BAR.height),
          backgroundColor: BAR_COLOR,
        }}
        initial={false}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: BAR_FADE, ease: 'linear' }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          pick(e)
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e)
        }}
        onPointerUp={release}
        onPointerCancel={release}
      >
        {LABELS.map((label, i) => (
          <span
            key={label}
            className="absolute inset-x-0 text-center fs-22 leading-30"
            style={{
              top: u(FIRST_LABEL_CENTER + LABEL_PITCH * i - 15),
              ...letterStyle(i, active, finger),
            }}
          >
            {label}
          </span>
        ))}
      </motion.div>
      <AnimatePresence>
        {active !== null && (
          <motion.div
            key="bubble"
            data-testid="friends-index-bubble"
            aria-hidden="true"
            className="pointer-events-none absolute z-5 flex items-center justify-center r-18 bg-[#f6f6f6] pt-5 fs-72 leading-none font-bold text-[#646464]"
            style={{
              left: u(BUBBLE.left),
              top: u(BUBBLE.top),
              width: u(BUBBLE.size),
              height: u(BUBBLE.size),
            }}
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { duration: BUBBLE_IN, ease: 'linear' },
            }}
            exit={{
              opacity: 0,
              transition: { duration: BUBBLE_OUT, ease: 'linear' },
            }}
          >
            {LABELS[active]}
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    host,
  )
}
