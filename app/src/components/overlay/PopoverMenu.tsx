import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate, AnimatePresence, motion, useMotionValue, usePresence, useTransform } from 'motion/react'
import { BackDismiss } from '@/components/overlay/BackDismiss'
import { POPOVER } from '@/components/overlay/motion'
import { OverlayPortal } from '@/components/overlay/OverlayPortal'
import { useExitedCallback } from '@/components/overlay/useExitedCallback'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'

/*
 * 상단바 아이콘에서 펼쳐지는 메뉴(채팅 탭 톱니). 잰 값은 video1 t107(영상, ±2).
 *   - 상자 x 320..686.5(폭 367), y 135..495(항목 4개 × 90), 흰색, 반지름 약 24(영상이라 불확실).
 *   - 그림자: 오른쪽·아래가 진하고 왼쪽·위는 옅다. 두 겹 `2.5u 5u 19.5u 검정 16%` + `0 0.5u 7.5u 검정 8%`(2026-12-11 다시 맞춤).
 *     스크린샷 3 #02(친구 톱니 메뉴, 상자 320..688 × 135..495)에서 바탕이 흰 곳의 네 변 바깥 밝기 단면을 여러 줄 평균해 쟀다
 *     (오른쪽 y 168..262, 아래 x 360..640, 왼쪽 y 168..262, 위 x 330..410). 가장자리 바로 밖의 어두운 정도(255 − 밝기)가
 *     오른쪽 32 · 아래 37 · 왼쪽 23 · 위 19.5 이고 약 22u 밖에서 1 로 줄어든다.
 *     CSS 그림자(가우스 σ = 흐림/2)를 두 겹으로 맞추니 네 단면 제곱평균 차 0.34(전 값 `3u 4u 16u 12%` + `0 0 4u 5%` 는 3.46 — 전체가 1.4~1.6 배 옅었음).
 *     video1 t107(채팅 톱니 메뉴, 아래쪽은 바탕에 글이 있어 뺌)에서도 오른쪽·왼쪽·위 단면 차가 2.98 → 1.67 로 줄었다.
 *   - 항목: 높이 90, fs 25, 굵기 400, 글 시작 x 351(안쪽 여백 31), 색 #191919(스크린샷 3 #02 친구 탭 톱니 메뉴의 주된 잉크.
 *     전에는 video1 영상 원본 #1e~#23 에서 #222222 — 스크린샷이 영상보다 앞선다, docs/requests/video3-friends.md 1).
 *     글 잉크 위 끝이 칸 가운데 정렬보다 2 아래(170 vs 168) → 위 여백 4. #02 의 textfit 줄 가운데(182.4 · 272.4)로는 1 아래(위 여백 5)였으나
 *     그렇게 하면 겹침이 나빠져(friends-v3-menu 1.53 → 1.66, ui-popover 4.01 → 4.34 — 2026-12-11 통합) 4 로 둔다(글꼴의 줄 높이 차이로 보임).
 *   - 어둠막 없음. 아래 화면은 그대로.
 * 움직임은 motion.ts 의 POPOVER. 오른쪽 위 모서리를 기준으로 높이·폭이 서로 다른 곡선으로 커진다.
 * 바깥을 누르면 닫히는지는 영상에 없다(닫힐 때 무엇을 눌렀는지 화면에 안 보임) → 투명한 막이 받아서 닫는다(미확인).
 */

export type PopoverItem = {
  label: string
  onPress: () => void
  testId?: string
}

type PopoverMenuProps = {
  open: boolean
  onClose: () => void
  onExited?: () => void
  items: PopoverItem[]
  /** 상자 윗변의 y(u). 기준: 톱니 아래 135 */
  top?: number
  /** 상자 오른쪽 끝과 화면 오른쪽 사이(u). 기준: 720 − 686.5 = 33.5 */
  right?: number
  /** 상자 폭(u). 기준 367 */
  width?: number
  dismissOnBack?: boolean
  testId?: string
}

export function PopoverMenu({ open, onClose, onExited, dismissOnBack = true, ...rest }: PopoverMenuProps) {
  const exited = useExitedCallback(open, onExited)
  return (
    <>
      {/* 뒤로 가기 = 닫기. 훅을 여기서 바로 부르지 않는 까닭은 BackDismiss.tsx */}
      <BackDismiss open={dismissOnBack && open} onClose={onClose} />
      <OverlayPortal>
        <AnimatePresence propagate onExitComplete={exited}>
          {open && <PopoverBody key="popover" onClose={onClose} {...rest} />}
        </AnimatePresence>
      </OverlayPortal>
    </>
  )
}

type BodyProps = Omit<PopoverMenuProps, 'open' | 'onExited' | 'dismissOnBack'>

function PopoverBody({ onClose, items, top = 135, right = 33.5, width = 367, testId }: BodyProps) {
  const contentRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  /** 지금 보이는 폭·높이의 비율(0..1) */
  const fw = useMotionValue(0)
  const fh = useMotionValue(0)
  const contentOpacity = useMotionValue(0)
  const [isPresent, safeToRemove] = usePresence()

  // 다 펼친 크기(px)를 먼저 잰다. 상자는 이 크기 안에서 잘려 보인다
  useLayoutEffect(() => {
    const el = contentRef.current
    if (el) setSize({ w: el.offsetWidth, h: el.offsetHeight })
  }, [])

  const boxW = useTransform(fw, (v) => (size ? v * size.w : 0))
  const boxH = useTransform(fh, (v) => (size ? v * size.h : 0))
  // 글자는 상자 아래쪽에서 모자란 높이의 0.7 배만큼 위로 올라가 있다가 따라 내려온다(맞춤값)
  const contentY = useTransform(fh, (v) => (size ? -POPOVER.contentLag * (1 - v) * size.h : 0))

  useEffect(() => {
    if (!size) return
    if (isPresent) {
      animate(fh, 1, { duration: POPOVER.heightDuration, ease: POPOVER.heightEase })
      animate(fw, 1, { duration: POPOVER.widthDuration, ease: POPOVER.widthEase })
      animate(contentOpacity, 1, { duration: POPOVER.contentFade, ease: 'linear' })
    } else if (boxRef.current) {
      animate(boxRef.current, { opacity: 0 }, { duration: POPOVER.outDuration, ease: 'linear' }).then(() => safeToRemove())
    }
  }, [size, isPresent, fh, fw, contentOpacity, safeToRemove])

  return (
    <div className="absolute inset-0" data-testid={testId}>
      {/* 바깥 누름을 받는 투명한 막 */}
      <div className="absolute inset-0" aria-hidden onClick={onClose} data-testid={testId && `${testId}-outside`} />
      <motion.div
        ref={boxRef}
        role="menu"
        className="absolute overflow-hidden r-24 bg-surface"
        style={{
          top: u(top),
          right: u(right),
          width: size ? boxW : u(width),
          height: size ? boxH : 'auto',
          visibility: size ? 'visible' : 'hidden',
          boxShadow: `${u(2.5)} ${u(5)} ${u(19.5)} rgba(0,0,0,0.16), 0 ${u(0.5)} ${u(7.5)} rgba(0,0,0,0.08)`,
        }}
      >
        <motion.div
          ref={contentRef}
          className="absolute top-0 right-0 py-0"
          style={{ width: u(width), y: contentY, opacity: contentOpacity }}
        >
          {items.map((item) => (
            <Pressable
              key={item.label}
              role="menuitem"
              shape="rect"
              onClick={() => {
                item.onPress()
                onClose()
              }}
              data-testid={item.testId}
              className="block h-90 w-full px-31 pt-4 text-left fs-25 text-[#191919]"
            >
              {item.label}
            </Pressable>
          ))}
        </motion.div>
      </motion.div>
    </div>
  )
}
