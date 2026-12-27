import { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue } from 'motion/react'
import { getUnitPx } from '@/app/unit'
import { Editable } from '@/components/edit/Editable'
import { BackDismiss } from '@/components/overlay/BackDismiss'
import { BOTTOM_SHEET } from '@/components/overlay/motion'
import { OverlayPortal } from '@/components/overlay/OverlayPortal'
import { useContent } from '@/data/content'
import { sendPhotos } from '@/data/actions'
import { getImageSize, useImageSrc } from '@/data/images'
import { toast } from '@/components/overlay/toast'
import { u } from '@/lib/u'
import { CameraGlyph, ExpandBadge, SelectRing } from '@/screens/room-extras/attachIcons'
import { PICKER_CONTENT_KEY, PICKER_DEFAULT, sanitizePicker, type PhotoSlot } from '@/screens/room-extras/content'
import { editPickerContent } from '@/screens/room-extras/editSheets'

/*
 * 사진 고르기(첨부 시트의 "사진" → video2 P1 @20.8). 값은 영상에서 잰 것(±2u, docs/spec/room-extras.md 2절).
 *   시트 윗변 81(상태바 아래 +33), 모서리 20, 뒤의 방은 어둡게 하지 않는다(어둠막 R 83→169 로 다 걷힘, burst 19.3~20.5).
 *   손잡이 (325, +15) 69x8 · × 잉크 46..75 x 151..181 · "전체보기 120"(굵게 29, 잉크 왼쪽 269, 줄 가운데 +84.5) + ⌄ 443..466 x 158..171
 *   전송 613..699 x 143..187(#f0f0f0, 글자 #919191 크기 27) · 첫 칸 카메라(#969696)
 *   격자: 정사각 236 칸 3개, 간격 6(가로·세로 같음), 첫 줄 위 211. 칸 가장자리(밝기 반값 자리, ±0.5):
 *     세로 0..235.5 · 241.6..477.7 · 483.7..720 / 가로 211.1..447.3 · 453.3..688.9 · 695.2..930.8 · 936.7..1172.9 · 1179.0..1415.3 · 1421.3..
 *     칸 안: 고르기 동그라미 지름 45, 가운데 (201.9, 32.8) · 크게 보기 30x30 왼쪽 위 (13.1, 192.7) — 칸 세 개에서 잰 평균
 *   아래 줄 1484..(88 + 제스처 바): 노란 동그라미 30..69 x 1508..1546 + "사진 묶어보내기"(크기 25, 왼쪽 84) · 요술봉(아래 WAND_PATH) · ⋯ 659..689 x 1525..1530
 * 열림(burst 19.3~20.5 @60): 첨부 시트가 닫힌 뒤 윗변 707 에 나타나 0.1초 머물고, 0.28초 동안 감속하며 81 로 올라온다
 *   (592·246·153·122·111·101·95·92·87·86·85·83·81 — 첨부 시트의 자리 찾기 곡선 BOTTOM_SHEET.settle 로 맞춤).
 * 닫힘: × 를 누르면 움직임 없이 바로 방(video2 @21.x).
 * 고르기·보내기(사진 묶어보내기, 2026-12-27 — 기준 영상 없음, 웹 검색으로 찾은 동작만): 칸을 누르면 고른 순서 번호가 노란 동그라미에 뜨고,
 *   전송이 노랗게 바뀌며 장수가 붙는다. 아래 줄 "사진 묶어보내기"를 누르면 켜고 끈다(기본 켬). 켜고 2장 이상이면 한 말풍선 격자로, 끄면 한 장씩 간다.
 *   고른 칸의 모양(번호 동그라미 색·크기, 전송 글자)은 정한 값(미확인).
 */

type PhotoPickerProps = { open: boolean; onClose: () => void; roomId: string }

/**
 * 요술봉(아래 줄, 칸 왼쪽 위 = 화면 565,1508). video2 @20.8 선 가운데·밝기 반값: 빛살 가운데 (587.05, 1525.0),
 * 빛살 7개(0·45·90·180·225·270·315°, 화면 아래가 +) 반지름 7.75 → 12.35 · 막대 135°(왼쪽 아래) 7.75 → 23.9 · 선 약 3.5
 */
const WAND_C = { x: 22.05, y: 17 }
/** deg 방향 선(가운데에서 from → to). side 만큼 선을 옆으로(deg − 90° 쪽) 옮긴다 */
function wandRay(deg: number, from: number, to: number, side = 0) {
  const r = (deg * Math.PI) / 180
  const at = (d: number) =>
    `${+(WAND_C.x + d * Math.cos(r) + side * Math.sin(r)).toFixed(2)} ${+(WAND_C.y + d * Math.sin(r) - side * Math.cos(r)).toFixed(2)}`
  return `M${at(from)}L${at(to)}`
}
// 막대는 빛살 가운데보다 왼쪽 위로 약 0.5 비켜 있다(x + y 가 1530·1534·1538·1541 줄에서 2111.5·2111.1·2111.9·2111.9 — 가운데는 2112.05)
const WAND_PATH = [0, 45, 90, 180, 225, 270, 315].map((deg) => wandRay(deg, 7.75, 12.35)).join('') + wandRay(135, 7.75, 23.9, -0.5)

export function PhotoPicker({ open, onClose, roomId }: PhotoPickerProps) {
  return (
    <>
      <BackDismiss open={open} onClose={onClose} />
      <OverlayPortal>{open && <PickerBody onClose={onClose} roomId={roomId} />}</OverlayPortal>
    </>
  )
}

/** 처음 나타나는 자리(윗변 707)까지의 거리: 707 − 81 */
const PEEK_OFFSET = 626
const PEEK_HOLD = 0.1

function PickerBody({ onClose, roomId }: { onClose: () => void; roomId: string }) {
  const content = sanitizePicker(useContent(PICKER_CONTENT_KEY, PICKER_DEFAULT))
  // 고른 칸(고른 순서대로)과 "사진 묶어보내기" 켬/끔
  const [picked, setPicked] = useState<number[]>([])
  const [bundle, setBundle] = useState(true)
  const [sending, setSending] = useState(false)
  const toggle = (i: number) =>
    setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : p.length >= BUNDLE_PICK_MAX ? p : [...p, i]))
  const send = () => {
    if (picked.length === 0 || sending) return
    setSending(true)
    const run = async () => {
      const images = await Promise.all(
        picked.map(async (i) => {
          const src = content.photos[i]?.image
          // 사진을 넣지 않은 칸은 회색 자리(예시 데이터의 사진처럼). 크기를 모르면 정사각
          if (!src) return { width: 1, height: 1 }
          const size = await getImageSize(src)
          return { width: size?.width ?? 0, height: size?.height ?? 0, src }
        }),
      )
      await sendPhotos(roomId, images, bundle)
      onClose()
    }
    run().catch((e: unknown) => {
      setSending(false)
      toast(e instanceof Error && e.message ? e.message : '사진을 보내지 못했습니다')
    })
  }
  const y = useMotionValue(PEEK_OFFSET * getUnitPx())
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    animate(y, 0, { delay: PEEK_HOLD, duration: BOTTOM_SHEET.settleDuration, ease: BOTTOM_SHEET.settleEase })
  }, [y])

  return (
    <motion.div
      className="absolute inset-x-0 bottom-0 overflow-hidden bg-white"
      style={{ y, top: `calc(var(--inset-top) + ${u(33)})`, borderTopLeftRadius: u(20), borderTopRightRadius: u(20) }}
      data-testid="room-extras-picker"
      data-room-id={roomId}
    >
      <div className="absolute inset-x-0 top-130 bottom-0 overflow-y-auto" data-testid="room-extras-picker-scroll">
        <Editable label="사진 고르기" testId="room-extras-picker-edit" onEdit={() => editPickerContent(content)}>
          <div
            className="grid grid-cols-[repeat(3,calc(var(--spacing)*236))] auto-rows-[calc(var(--spacing)*236)] gap-6"
            style={{ paddingBottom: `calc(${u(88)} + var(--inset-bottom))` }}
          >
            <span className="flex items-center justify-center bg-[#969696]" aria-label="카메라">
              <CameraGlyph width={69} ring="#969696" />
            </span>
            {content.photos.map((slot, i) => (
              <PickerCell key={i} slot={slot} order={picked.indexOf(i)} onToggle={() => toggle(i)} index={i} />
            ))}
          </div>
        </Editable>
      </div>
      <div className="absolute top-15 left-325 h-8 w-69 r-4 bg-[#949494]" aria-hidden />
      <button type="button" className="absolute top-41 left-17 flex size-88 items-center justify-center" aria-label="닫기" data-testid="room-extras-picker-close" onClick={onClose}>
        <svg viewBox="0 0 30 30" className="size-30" aria-hidden>
          <path d="M1.5 1.5L28.5 28.5M28.5 1.5L1.5 28.5" stroke="#191919" strokeWidth={3} strokeLinecap="round" />
        </svg>
      </button>
      <Editable label="앨범" testId="room-extras-picker-title-edit" onEdit={() => editPickerContent(content)}>
        <span className="absolute top-84.5 left-269 flex h-0 items-center gap-10 fs-29 font-bold whitespace-nowrap text-[#191919]">
          {/* 사진 수는 앨범 이름보다 가늘고 옅다(@20.8: 획 약 3u 대 4u, 획 가운데 #3d3d3d 대 #020202 — 같은 영상의 #191919 보통 글자는 #2b2b2b) */}
          <span>
            {content.album} <span className="font-normal text-[#333333]">{content.count}</span>
          </span>
          <svg viewBox="0 0 23 13" className="h-13 w-23" aria-hidden>
            <path d="M2 2L11.5 11L21 2" fill="none" stroke="#191919" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </Editable>
      {picked.length === 0 ? (
        <>
          <span className="absolute top-62 left-613 h-44 w-86 r-22 bg-[#f0f0f0]" aria-hidden />
          <span className="absolute top-85.75 left-613 flex h-0 w-86 items-center justify-center fs-27 text-[#919191]">전송</span>
        </>
      ) : (
        // 고르면 노랗게 + 장수(정한 모양). 오른쪽 끝은 빈 전송과 같은 699
        <button
          type="button"
          className="absolute top-62 right-21 flex h-44 min-w-86 items-center justify-center gap-8 r-22 bg-[#fee500] px-20 fs-27 whitespace-nowrap text-[#191919]"
          data-testid="room-extras-picker-send"
          onClick={send}
        >
          <span className="font-bold">{picked.length}</span>
          <span>전송</span>
        </button>
      )}
      <div className="absolute inset-x-0 bottom-0 bg-white" style={{ height: `calc(${u(116 - 28)} + var(--inset-bottom))` }} data-testid="room-extras-picker-bar">
        <button
          type="button"
          role="switch"
          aria-checked={bundle}
          aria-label="사진 묶어보내기"
          data-testid="room-extras-picker-bundle"
          className="absolute top-14 left-20 h-60 w-250"
          onClick={() => setBundle((b) => !b)}
        >
          <svg viewBox="0 0 40 40" className="absolute top-10 left-10 size-40" aria-hidden>
            {/* 켬: 노랑(@20.8). 끔: 회색 동그라미 + 흰 체크(정한 모양) */}
            <circle cx={20} cy={20} r={19.75} fill={bundle ? '#fde502' : '#d4d4d4'} />
            <path d="M11 20L17 26L29 14" fill="none" stroke={bundle ? '#191919' : '#ffffff'} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {/* 잉크(@20.8) 84..247 x 1517..1539 */}
          <span className="absolute top-32 left-63 flex h-0 items-center fs-25 whitespace-nowrap text-[#191919]">사진 묶어보내기</span>
        </button>
        <svg viewBox="0 0 40 40" className="absolute top-24 left-565 size-40" aria-hidden>
          <path d={WAND_PATH} stroke="#c3c1c2" strokeWidth={3.5} strokeLinecap="round" />
        </svg>
        <svg viewBox="0 0 30 7" className="absolute top-39 left-660 h-7 w-30" aria-hidden>
          <circle cx={3.5} cy={3.5} r={3.5} fill="#222" />
          <circle cx={14.5} cy={3.5} r={3.5} fill="#222" />
          <circle cx={25.5} cy={3.5} r={3.5} fill="#222" />
        </svg>
      </div>
    </motion.div>
  )
}

/** 한 번에 고를 수 있는 장수(카카오 안내 30장) */
const BUNDLE_PICK_MAX = 30

/**
 * 격자 한 칸: 사진(편집에서 넣은 것) 또는 회색 자리표시 + 고르기 동그라미(179.5,10.25) + 크게 보기(13,193).
 * 누르면 고르기/풀기. 고른 칸은 동그라미가 노랗게 차고 고른 순서 번호가 뜨며, 사진이 살짝 어두워진다(정한 모양).
 */
function PickerCell({ slot, order, onToggle, index }: { slot: PhotoSlot; order: number; onToggle: () => void; index: number }) {
  const src = useImageSrc(slot.image)
  const picked = order >= 0
  return (
    <button
      type="button"
      className="relative overflow-hidden bg-[#f1f1f1]"
      aria-pressed={picked}
      aria-label={`사진 ${index + 1}`}
      data-testid="room-extras-picker-cell"
      onClick={onToggle}
    >
      {src && <img src={src} alt="" className="absolute inset-0 size-full object-cover" draggable={false} />}
      {picked && <span className="absolute inset-0 bg-[rgba(0,0,0,0.2)]" aria-hidden />}
      <span className="absolute top-10.25 left-179.5">
        {picked ? (
          <span className="flex size-45 items-center justify-center rounded-full bg-[#fee500] fs-24 font-bold text-[#191919]" aria-hidden>
            {order + 1}
          </span>
        ) : (
          <SelectRing size={45} />
        )}
      </span>
      <span className="absolute top-193 left-13">
        <ExpandBadge />
      </span>
    </button>
  )
}
