import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { ROOM_LABEL, ROOM_TEXT } from '@/screens/room/content'
import { HashIcon, KeyboardIcon, PlusIcon, SendIcon, SmileIcon } from '@/screens/room/icons'
import { BOTTOM_SPACE, PILL, PILL_BOTTOM_GAP } from '@/screens/room/metrics'
import type { RoomTheme } from '@/screens/room/theme'

/*
 * 알약 안의 자리(알약 왼쪽 위 19.5,1464 기준, 1.1):
 * + 원 34.5,1477.5,60 → (15, 13.5) · # 원 625.5,1477.5,60 → (606, 13.5) — screenshots3 #15(+) · #16(#) 의 선명한 값.
 *   (영상에서 잰 전 값 35.5,1479,59 · 626.5,1479,59 보다 1 크고 1~1.5 위)
 * 이모티콘 원 가운데 (580,1508.5) 지름 43 → (539, 23)(#15 원 559..601 × 1487..1529 와 같음) · 자리표시 잉크 시작 113(글자 여백 약 1) → 92.5
 * 커서 110,1494,3.5,27 → (90.5, 30)
 * 보내기 원(글을 쳤을 때 # 자리, #15): 노랑 625.5,1477.5,60 → # 과 같은 자리.
 * 키보드 버튼(이모티콘 패널이 열려 있을 때, video2@24.3): 둥근 사각 561,845,39.5(패널 때 알약 위 820) → (541.5, 25). 가운데가 이모티콘 원과 같다.
 */
const SPOT = {
  attach: { left: 15, top: 13.5, size: 60 },
  emoji: { left: 539, top: 23, size: 43 },
  hash: { left: 606, top: 13.5, size: 60 },
  keyboard: { left: 541.5, top: 25, size: 39.5, radius: 10 },
  text: { left: 92.5, right: 539 - 12, fs: 27 },
  caret: { left: 90.5, top: 30, w: 3.5, h: 27 },
}
/** 이모티콘 버튼 원 색: 알약 위에서 #cfd4d7(1.1 의 #d1d6d9 와 ±2). 키보드 버튼의 사각도 같은 색(video2@24.3 #ccd1d6 ±2) */
const EMOJI_BUTTON_BG = '#cfd4d7'
/** 알약 위아래의 옅은 그림자(1.1: 위 1444..1463 이 배경보다 3~5 어두움). 흐림 반경은 미확인 → 20 */
const PILL_SHADOW = `0 0 ${u(20)} rgba(0, 0, 0, 0.05)`
/** 커서 깜박임: 0.5초 켜짐 · 0.5초 꺼짐(video2@6.9~8.9 를 초당 30장으로 잼) */
const BLINK = { duration: 1, times: [0, 0.5, 0.5, 1], repeat: Infinity, ease: 'linear' as const }

type InputBarProps = {
  theme: RoomTheme
  /** Enter 로 보낸 글(앞뒤 빈칸을 뺀 것). 빈 글은 보내지 않는다 */
  onSend: (text: string) => void
  /** + 를 누르면. 평소: 첨부 시트(GeneralRoom). 편집 모드: 사진 메시지 */
  onAttach?: () => void
  /** 이모티콘 단추를 누르면. 평소: 이모티콘 패널 열기(GeneralRoom). 편집 모드: 이모티콘 고르기 */
  onEmoji?: () => void
  /** 이모티콘 패널이 열려 있으면 이모티콘 단추 자리에 키보드 버튼(room-extras 3.3) */
  panelOpen?: boolean
  /** 키보드 버튼을 누르면(패널을 닫는다). 그 뒤 입력칸에 초점을 준다(기기에서는 키보드가 패널 자리에 올라온다) */
  onKeyboard?: () => void
  /** 입력칸을 누르면(패널이 열려 있으면 키보드로 바뀌므로 패널을 닫는다 — room-extras 3.1절 "열기" 줄 · 3.3절) */
  onInputFocus?: () => void
  /** 편집 모드에서만 준다: 알약 바로 위에 놓을 줄(RoomEditRow). 입력줄 판이 이 줄 뒤까지 덮는다 */
  above?: ReactNode
}

/**
 * 입력줄 영역(1.1): 방 배경 87% 의 판 위에 흰색 80% 알약(19.5..700.5, 높이 89).
 * 판 위 가장자리 = 알약 위 가장자리(1464). 알약 아래는 제스처 바 위 19(키보드가 오르면 시스템이 아래 여백을 0 으로 준다 → 키보드 위 19).
 * 이모티콘 패널이 열리면 아래 자리(BOTTOM_SPACE)가 패널 높이가 되어 알약이 패널 위 19 로 올라간다(room-extras 3.1).
 * 글을 치면(앞뒤 빈칸을 뺀 글이 있으면) # 자리에 노란 보내기 버튼(screenshots3 #15). 누르거나 Enter 로 보낸다.
 * 방에 들어오면 키보드 없이도 커서가 깜박인다(video2@7.3, video1@69.9) → 입력칸에 초점이 없을 때도 같은 자리에 커서를 그린다.
 * # 은 결과 자료가 없어 눌림 표시만. +·이모티콘이 하는 일은 부르는 쪽이 정한다(평소: 첨부 시트·이모티콘 패널, 편집 모드: 사진·이모티콘 보내기).
 */
export function InputBar({ theme, onSend, onAttach, onEmoji, panelOpen = false, onKeyboard, onInputFocus, above }: InputBarProps) {
  const [text, setText] = useState('')
  const [focused, setFocused] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const canSend = text.trim() !== ''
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
      style={{ paddingBottom: `calc(${u(PILL_BOTTOM_GAP)} + ${BOTTOM_SPACE})` }}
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
          className="absolute size-60 rounded-full bg-[#ffffff]"
          style={{ left: u(SPOT.attach.left), top: u(SPOT.attach.top), color: theme.appBarInk }}
        >
          <PlusIcon />
        </Pressable>
        <input
          ref={input}
          data-testid="room-input"
          type="text"
          enterKeyHint="send"
          value={text}
          placeholder={ROOM_TEXT.placeholder}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => {
            setFocused(true)
            onInputFocus?.()
          }}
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
        {panelOpen ? (
          <Pressable
            shape="circle"
            circleSize={SPOT.keyboard.size}
            aria-label={ROOM_LABEL.keyboard}
            data-testid="room-keyboard"
            onClick={() => {
              // 키보드 버튼: 패널을 닫고 입력칸에 초점(기기에서는 키보드가 패널 자리에 올라온다)
              onKeyboard?.()
              input.current?.focus()
            }}
            className="absolute size-39.5"
            style={{ left: u(SPOT.keyboard.left), top: u(SPOT.keyboard.top), borderRadius: u(SPOT.keyboard.radius), backgroundColor: EMOJI_BUTTON_BG, color: theme.appBarInk }}
          >
            <KeyboardIcon />
          </Pressable>
        ) : (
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
        )}
        {canSend ? (
          <Pressable
            shape="circle"
            circleSize={SPOT.hash.size}
            aria-label={ROOM_LABEL.send}
            data-testid="room-send"
            // 누르는 동안 입력칸의 초점을 빼앗지 않는다(기기에서 키보드가 내려가지 않게)
            onPointerDown={(e) => e.preventDefault()}
            onClick={send}
            className="absolute size-60 rounded-full"
            style={{ left: u(SPOT.hash.left), top: u(SPOT.hash.top), backgroundColor: theme.bubbleMine }}
          >
            <SendIcon />
          </Pressable>
        ) : (
          <Pressable
            shape="circle"
            circleSize={SPOT.hash.size}
            aria-label={ROOM_LABEL.hash}
            data-testid="room-hash"
            className="absolute size-60 rounded-full bg-[#ffffff]"
            style={{ left: u(SPOT.hash.left), top: u(SPOT.hash.top), color: theme.appBarInk }}
          >
            <HashIcon />
          </Pressable>
        )}
      </div>
    </div>
  )
}
