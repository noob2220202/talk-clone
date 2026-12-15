import { useEffect } from 'react'
import { animate, AnimatePresence, motion, useMotionValue, usePresence } from 'motion/react'
import { BackDismiss } from '@/components/overlay/BackDismiss'
import { Dim } from '@/components/overlay/Dim'
import { BOTTOM_SHEET, DIM_IN } from '@/components/overlay/motion'
import { OverlayPortal } from '@/components/overlay/OverlayPortal'
import { useExitedCallback } from '@/components/overlay/useExitedCallback'
import { formatPhone } from '@/lib/phone'
import { u } from '@/lib/u'
import { PHONE } from '@/screens/profile/icons'

/*
 * 친구 프로필의 "통화" 를 누르면 올라오는 "통화하기" 시트(영상 5 — 2026-12-15 화면 녹화 07:35, 채팅방 서랍 → 대화상대 → 프로필 → 통화).
 * 잰 값(480x1066 프레임 11.5초, × 1.5 → u. 영상이라 ±2):
 *   - 시트: 윗변 y 1114.5(화면 아래까지 485.5), 위 모서리 반지름 약 45, 바탕 #f5f5f5(카드 바깥 화소 245,245,245).
 *   - 손잡이: 윗변 + 18 가운데, 69 x 6, #959595(149,149,149).
 *   - 제목 "통화하기": 줄 가운데 윗변 + 78, 가운데 정렬, 굵게.
 *   - 카드 둘: x 30..690, 흰색, 반지름 약 24.
 *       보이스톡 카드: 윗변 + 132, 높이 139.5. 이름 "보이스톡" 줄 가운데 카드 위 + 49.5, 아래 글 "중요한 순간을 기록해주는 통화녹음" + 91.5(#767676).
 *       번호 카드: 윗변 + 291, 높이 133.5. 번호 한 줄(가운데).
 *     그림 틀: 가운데 x 97.5, 75 x 75 둥근 네모(모서리 약 24, 옅은 테 — 2026-12-15 사용자 지적 뒤 다시 봄). 보이스톡 = 옅은 초록 틀(227,249,237) 안 초록 전화기, 번호 = 옅은 회청 틀 안 회청(131,166,198) 연락처 카드.
 *     글 시작 x 154.5.
 *   - 번호 카드 아래 끝 → 화면 아래 61(제스처 바 포함).
 *   - 어둠막: 시트가 올라오며 뒤 프로필이 조금 어두워진다(배경 화소 80,88,97 → 60,65,73 → 덮는 검정 약 0.26).
 * 전화번호(친구 데이터의 phone)가 없는 친구는 프로필 단추가 "보이스톡" 이고 시트에는 보이스톡 카드만 둔다(기준에 없는 모습 — 미확인).
 * 카드를 눌렀을 때의 화면(보이스톡 통화·전화 걸기)은 기준에 없다 → 눌림만 보이고 아무 일이 없다.
 * 움직임: 첨부 시트(BOTTOM_SHEET)와 같은 열기·닫기. 손잡이 끌기는 기준에 없어 두지 않았다(어둠막을 누르거나 뒤로 가기로 닫힘).
 */

const SHEET_TOP_GAP = 1600 - 1114.5
const DIM = 0.26

type CallSheetProps = {
  open: boolean
  onClose: () => void
  /** 친구 전화번호(숫자만 또는 하이픈). 없으면 번호 카드를 두지 않는다 */
  phone?: string
}

export function CallSheet({ open, onClose, phone }: CallSheetProps) {
  const exited = useExitedCallback(open, undefined)
  return (
    <>
      <BackDismiss open={open} onClose={onClose} />
      <OverlayPortal>
        <AnimatePresence propagate onExitComplete={exited}>
          {open && <CallSheetBody key="call-sheet" onClose={onClose} phone={phone} />}
        </AnimatePresence>
      </OverlayPortal>
    </>
  )
}

function CallSheetBody({ onClose, phone }: Omit<CallSheetProps, 'open'>) {
  const y = useMotionValue('100%')
  const dimOpacity = useMotionValue(0)
  const [isPresent, safeToRemove] = usePresence()
  useEffect(() => {
    if (isPresent) {
      animate(dimOpacity, 1, DIM_IN)
      animate(y, '0%', { delay: BOTTOM_SHEET.openDelay, duration: 0.2, ease: [0.2, 0.8, 0.2, 1] })
    } else {
      animate(y, '100%', { duration: BOTTOM_SHEET.closeDuration, ease: BOTTOM_SHEET.closeEase })
      animate(dimOpacity, 0, DIM_IN).then(() => safeToRemove())
    }
  }, [isPresent, y, dimOpacity, safeToRemove])
  const number = phone ? formatPhone(phone) : ''
  return (
    <div className="absolute inset-0" data-testid="call-sheet">
      <motion.div className="absolute inset-0" style={{ opacity: dimOpacity }}>
        <Dim alpha={DIM} onClick={onClose} testId="call-sheet-dim" />
      </motion.div>
      <motion.div
        className="absolute inset-x-0 bottom-0 bg-[#f5f5f5]"
        style={{ y, minHeight: u(SHEET_TOP_GAP), borderTopLeftRadius: u(45), borderTopRightRadius: u(45), paddingBottom: 'var(--inset-bottom)' }}
        role="dialog"
        aria-modal
        aria-label="통화하기"
      >
        <div className="relative h-132">
          <div className="absolute top-15 left-1/2 h-6 w-69 -translate-x-1/2 r-3 bg-[#959595]" />
          <h2 className="absolute inset-x-0 top-58 text-center fs-28 leading-40 font-semibold text-ink">통화하기</h2>
        </div>
        <Card height={139.5} testId="call-sheet-voice">
          <IconCircle bg="#e3f9ed">
            <svg viewBox="0 0 40 40" className="size-40" aria-hidden="true">
              <path d={PHONE} fill="#22c35e" />
            </svg>
          </IconCircle>
          <div className="min-w-0 flex-1">
            <p className="truncate fs-28 leading-38 font-medium text-ink">보이스톡</p>
            <p className="mt-4 truncate fs-24 leading-32 text-[#767676]">중요한 순간을 기록해주는 통화녹음</p>
          </div>
        </Card>
        {number && (
          <div className="mt-19.5">
            <Card height={133.5} testId="call-sheet-number">
              <IconCircle bg="#eef3f8">
                <ContactIcon />
              </IconCircle>
              <p className="min-w-0 flex-1 truncate fs-28 leading-38 font-medium text-ink" data-testid="call-sheet-phone">
                {number}
              </p>
            </Card>
          </div>
        )}
        <div className="h-61" />
      </motion.div>
    </div>
  )
}

function Card({ height, testId, children }: { height: number; testId: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className="mx-30 flex w-660 items-center overflow-hidden r-24 bg-white text-left transition-colors active:bg-[#ececec]"
      style={{ height: u(height) }}
      data-testid={testId}
    >
      {children}
    </button>
  )
}

/** 75 x 75 둥근 네모(모서리 약 24, 옅은 테), 가운데 x 97.5(카드 왼쪽 30 → 틀 왼쪽 30), 글은 틀 오른쪽 끝 + 19.5 = 154.5 에서 시작 */
function IconCircle({ bg, children }: { bg: string; children: React.ReactNode }) {
  return (
    <span
      className="mr-19.5 ml-30 flex size-75 shrink-0 items-center justify-center r-24"
      style={{ backgroundColor: bg, boxShadow: `inset 0 0 0 ${u(1.5)} rgba(0,0,0,0.06)` }}
    >
      {children}
    </span>
  )
}

/** 연락처 카드 그림(영상: 회청색 둥근 네모 안 흰 사람). 지름 75 원 안에 36 크기 */
function ContactIcon() {
  return (
    <svg viewBox="0 0 36 36" className="size-44" aria-hidden="true">
      <rect x="5" y="4" width="26" height="28" rx="4" fill="#83a6c6" />
      <rect x="2.5" y="10" width="4" height="3" rx="1.5" fill="#83a6c6" />
      <rect x="2.5" y="17" width="4" height="3" rx="1.5" fill="#83a6c6" />
      <rect x="2.5" y="24" width="4" height="3" rx="1.5" fill="#83a6c6" />
      <circle cx="18" cy="14.5" r="4.2" fill="#ffffff" />
      <path d="M10.5 26.5Q11.5 20.5 18 20.5Q24.5 20.5 25.5 26.5Z" fill="#ffffff" />
    </svg>
  )
}
