import { useState, type CSSProperties, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { ROOM_LABEL, ROOM_TEXT } from '@/screens/room/content'
import { HashIcon, PlusIcon, SmileIcon } from '@/screens/room/icons'
import { PILL, PILL_BOTTOM_GAP } from '@/screens/room/metrics'
import type { RoomTheme } from '@/screens/room/theme'

/*
 * 알약 안의 자리(알약 왼쪽 위 19.5,1464 기준, 1.1):
 * + 원 35.5,1479,59 → (16, 15) · 이모티콘 원 가운데 (580,1508.5) 지름 43 → (539, 23)
 * # 원 가운데 (656,1508.5) 지름 59 → (607, 15) · 자리표시 잉크 시작 113(글자 여백 약 1) → 92.5
 * 커서 110,1494,3.5,27 → (90.5, 30)
 */
const SPOT = {
  attach: { left: 16, top: 15, size: 59 },
  emoji: { left: 539, top: 23, size: 43 },
  hash: { left: 607, top: 15, size: 59 },
  text: { left: 92.5, right: 539 - 12, fs: 27 },
  caret: { left: 90.5, top: 30, w: 3.5, h: 27 },
}
/** 이모티콘 버튼 원 색: 알약 위에서 #cfd4d7(1.1 의 #d1d6d9 와 ±2) */
const EMOJI_BUTTON_BG = '#cfd4d7'
/** 알약 위아래의 옅은 그림자(1.1: 위 1444..1463 이 배경보다 3~5 어두움). 흐림 반경은 미확인 → 20 */
const PILL_SHADOW = `0 0 ${u(20)} rgba(0, 0, 0, 0.05)`
/** 커서 깜박임: 0.5초 켜짐 · 0.5초 꺼짐(video2@6.9~8.9 를 초당 30장으로 잼) */
const BLINK = { duration: 1, times: [0, 0.5, 0.5, 1], repeat: Infinity, ease: 'linear' as const }

type InputBarProps = {
  theme: RoomTheme
  /** Enter 로 보낸 글(앞뒤 빈칸을 뺀 것). 빈 글은 보내지 않는다 */
  onSend: (text: string) => void
  /** 편집 모드에서만 준다: + 를 누르면(사진 메시지). 주지 않으면 평소처럼 눌림 표시만 */
  onAttach?: () => void
  /** 편집 모드에서만 준다: 이모티콘 단추를 누르면(이모티콘 고르기). 주지 않으면 눌림 표시만 */
  onEmoji?: () => void
  /** 편집 모드에서만 준다: 알약 바로 위에 놓을 줄(RoomEditRow). 입력줄 판이 이 줄 뒤까지 덮는다 */
  above?: ReactNode
}

/**
 * 입력줄 영역(1.1): 방 배경 87% 의 판 위에 흰색 80% 알약(19.5..700.5, 높이 89).
 * 판 위 가장자리 = 알약 위 가장자리(1464). 알약 아래는 제스처 바 위 19(키보드가 오르면 시스템이 아래 여백을 0 으로 준다 → 키보드 위 19).
 * 글을 쳤을 때의 모양(보내기 버튼 등)은 자료가 없어 Enter 로 보낸다.
 * 방에 들어오면 키보드 없이도 커서가 깜박인다(video2@7.3, video1@69.9) → 입력칸에 초점이 없을 때도 같은 자리에 커서를 그린다.
 * +(첨부)·이모티콘·# 은 눌림 표시만 하고 아무 일도 하지 않는다(첨부 시트·이모티콘 패널은 만들지 않는다 — 사용자 결정 2026-12-09, # 은 결과 자료 없음).
 * 편집 모드에서만 + 와 이모티콘이 일을 한다(onAttach·onEmoji, docs/EDITING.md 4절 room). 평소에는 이 둘과 above 를 주지 않으므로 그대로다.
 */
export function InputBar({ theme, onSend, onAttach, onEmoji, above }: InputBarProps) {
  const [text, setText] = useState('')
  const [focused, setFocused] = useState(false)
  const send = () => {
    const value = text.trim()
    if (!value) return
    onSend(value)
    setText('')
  }
  return (
    <div
      data-testid="room-input-bar"
      className="absolute inset-x-0 bottom-0 z-10"
      style={{ paddingBottom: `calc(${u(PILL_BOTTOM_GAP)} + var(--inset-bottom))` }}
    >
      <div aria-hidden className="absolute inset-0" style={{ backgroundColor: theme.inputPanel }} />
      {above}
      <div
        className="relative rounded-full"
        style={{ marginLeft: u(PILL.left), width: u(PILL.width), height: u(PILL.height), backgroundColor: theme.pill, boxShadow: PILL_SHADOW }}
      >
        <Pressable
          shape="circle"
          circleSize={SPOT.attach.size}
          aria-label={ROOM_LABEL.attach}
          data-testid="room-attach"
          onClick={onAttach}
          className="absolute size-59 rounded-full bg-[#ffffff]"
          style={{ left: u(SPOT.attach.left), top: u(SPOT.attach.top), color: theme.appBarInk }}
        >
          <PlusIcon />
        </Pressable>
        <input
          data-testid="room-input"
          type="text"
          enterKeyHint="send"
          value={text}
          placeholder={ROOM_TEXT.placeholder}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            // 한글 조합 중의 Enter 는 글자를 확정하는 것이라 보내지 않는다
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) send()
          }}
          className="absolute top-0 h-full bg-transparent fs-27 outline-none placeholder:text-(--room-placeholder)"
          style={
            {
              left: u(SPOT.text.left),
              width: u(SPOT.text.right - SPOT.text.left),
              color: theme.bubbleInk,
              caretColor: theme.caret,
              '--room-placeholder': theme.placeholderInk,
            } as CSSProperties
          }
        />
        {!focused && text === '' && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute"
            style={{ left: u(SPOT.caret.left), top: u(SPOT.caret.top), width: u(SPOT.caret.w), height: u(SPOT.caret.h), backgroundColor: theme.caret }}
            animate={{ opacity: [1, 1, 0, 0] }}
            transition={BLINK}
          />
        )}
        <Pressable
          shape="circle"
          circleSize={SPOT.emoji.size}
          aria-label={ROOM_LABEL.emoji}
          data-testid="room-emoji"
          onClick={onEmoji}
          className="absolute size-43 rounded-full"
          style={{ left: u(SPOT.emoji.left), top: u(SPOT.emoji.top), backgroundColor: EMOJI_BUTTON_BG, color: theme.appBarInk }}
        >
          <SmileIcon />
        </Pressable>
        <Pressable
          shape="circle"
          circleSize={SPOT.hash.size}
          aria-label={ROOM_LABEL.hash}
          data-testid="room-hash"
          className="absolute size-59 rounded-full bg-[#ffffff]"
          style={{ left: u(SPOT.hash.left), top: u(SPOT.hash.top), color: theme.appBarInk }}
        >
          <HashIcon />
        </Pressable>
      </div>
    </div>
  )
}
