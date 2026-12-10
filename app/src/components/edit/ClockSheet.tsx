import { useState } from 'react'
import { EditButton, EditChip, EditSwitch, FieldBlock, SheetHeader } from '@/components/edit/editParts'
import { EDIT_GRAY_BG, EDIT_SUB, FULL_SHEET, INPUT_CLASS, INPUT_STYLE } from '@/components/edit/editTheme'
import { fromDateTimeInputs, toDateInput, toTimeInput } from '@/components/edit/formValue'
import { describeClock } from '@/components/edit/timeText'
import { BottomSheet } from '@/components/overlay/BottomSheet'
import { bumpClock, now, setClockState, setClockTo, useClockState, useNow, type ClockState } from '@/lib/clock'
import { formatClock, formatDateDivider } from '@/lib/time'
import { u } from '@/lib/u'

/*
 * 시계 시트(openClockSheet). 앱이 생각하는 '지금'(가상 시계, @/lib/clock)을 바꾼다. docs/EDITING.md 1절 "시계".
 *   - 맨 위: 지금 시계 상태(실제 시각 / 맞춘 시각에서 흐르는 중 / 멈춤)와 그 시계의 지금 시각(1초마다 새로 그림)
 *   - 흐름/멈춤: 지금 시각에서 멈추거나, 멈춘 시각부터 다시 흐르게
 *   - 날짜·시각 맞추기: 고른 시각으로(흐름/멈춤은 지금 상태 그대로)
 *   - 건너뛰기 +1분·+10분·+1시간·+1일
 *   - 실제 시각으로
 * 바꾸면 바로 화면(채팅 목록의 시각 등)에 보인다. 저장은 data/settings.ts 가 시계를 듣고 한다(앱을 다시 열어도 그대로).
 */

const MINUTE = 60_000
const BUMPS = [
  { id: '1m', label: '+1분', ms: MINUTE },
  { id: '10m', label: '+10분', ms: 10 * MINUTE },
  { id: '1h', label: '+1시간', ms: 60 * MINUTE },
  { id: '1d', label: '+1일', ms: 24 * 60 * MINUTE },
]

/** 시계 상태가 바뀔 때마다 입력칸을 새 시각으로 채우려고 key 로 쓴다 */
function stateKey(state: ClockState): string {
  return state.mode === 'real' ? 'real' : state.mode === 'shift' ? `shift:${state.offsetMs}` : `frozen:${state.at}`
}

export function ClockSheet({ open, onClose, onExited }: { open: boolean; onClose: () => void; onExited: () => void }) {
  const state = useClockState()
  // 맨 위 시각은 1초마다(흐르는 중이면 분이 바뀌는 것이 바로 보이게)
  const current = useNow(1000)
  const running = state.mode !== 'frozen'

  return (
    <BottomSheet open={open} onClose={onClose} onExited={onExited} halfHeight={FULL_SHEET} testId="edit-clock">
      {/* 쌓임 맥락(isolate): 머리줄의 z-1 이 이 시트 안에서만 통하게(EditSheet 와 같은 까닭 — docs/requests/edit-core.md 7) */}
      <div className="isolate" data-testid="edit-clock-body">
        <div className="sticky top-0 z-1 bg-white">
          <SheetHeader title="시계" onClose={onClose} closeTestId="edit-clock-close" />
        </div>
        <div className="mx-40 mt-8 r-24 px-32 py-26" style={{ backgroundColor: EDIT_GRAY_BG }}>
          <div className="fs-25 leading-34" style={{ color: EDIT_SUB }} data-testid="edit-clock-state">
            {describeClock(state)}
          </div>
          <div className="mt-6 fs-56 leading-72 font-bold text-ink tabular-nums" data-testid="edit-clock-now">
            {formatClock(current)}
          </div>
          <div className="fs-28 leading-40 text-ink" data-testid="edit-clock-date">
            {formatDateDivider(current)}
          </div>
        </div>
        <FieldBlock>
          <EditSwitch label="시계 흐름(끄면 지금 시각에 멈춤)" on={running} onChange={(on) => setClockTo(now(), on)} testId="edit-clock-run" />
        </FieldBlock>
        <ClockInputs key={stateKey(state)} running={running} />
        <FieldBlock label="건너뛰기">
          <div className="flex flex-wrap gap-12">
            {BUMPS.map((b) => (
              <EditChip key={b.id} onClick={() => bumpClock(b.ms)} data-testid={`edit-clock-bump-${b.id}`}>
                {b.label}
              </EditChip>
            ))}
          </div>
        </FieldBlock>
        <FieldBlock help="실제 시각으로 돌아가면 기기의 시각을 그대로 따릅니다.">
          <EditButton className="w-full" disabled={state.mode === 'real'} onClick={() => setClockState({ mode: 'real' })} data-testid="edit-clock-real">
            실제 시각으로
          </EditButton>
        </FieldBlock>
        <div style={{ height: `calc(var(--inset-bottom) + ${u(40)})` }} />
      </div>
    </BottomSheet>
  )
}

/** 날짜·시각 입력칸 + "이 시각으로 맞추기". 처음 값은 열 때(또는 시계를 바꾼 때)의 시계 시각 */
function ClockInputs({ running }: { running: boolean }) {
  const [date, setDate] = useState(() => toDateInput(now()))
  const [time, setTime] = useState(() => toTimeInput(now()))
  const target = fromDateTimeInputs(date, time)
  return (
    <FieldBlock label="날짜·시각 맞추기" help={running ? '맞춘 시각부터 실제처럼 흐릅니다.' : '맞춘 시각에 멈춰 있습니다.'}>
      <div className="flex gap-14">
        <input
          type="date"
          aria-label="날짜"
          className={INPUT_CLASS}
          style={INPUT_STYLE}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          data-testid="edit-clock-date-input"
        />
        <input
          type="time"
          aria-label="시각"
          className={INPUT_CLASS}
          style={INPUT_STYLE}
          value={time}
          onChange={(e) => setTime(e.target.value)}
          data-testid="edit-clock-time-input"
        />
      </div>
      <EditButton
        variant="primary"
        className="mt-16 w-full"
        disabled={target === null}
        onClick={() => {
          if (target !== null) setClockTo(target, running)
        }}
        data-testid="edit-clock-apply"
      >
        이 시각으로 맞추기
      </EditButton>
    </FieldBlock>
  )
}
