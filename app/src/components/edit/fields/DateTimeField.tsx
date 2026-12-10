import type { Field } from '@/components/edit/editTypes'
import { EditChip } from '@/components/edit/editParts'
import { EDIT_SUB, INPUT_CLASS, INPUT_STYLE } from '@/components/edit/editTheme'
import { fromDateTimeInputs, toDateInput, toTimeInput } from '@/components/edit/formValue'
import { formatFullTime } from '@/components/edit/timeText'
import { now, useNow } from '@/lib/clock'
import { formatClock } from '@/lib/time'

/*
 * 시각 필드(값 = ms). 대화를 꾸밀 때 메시지 시각을 빠르게 정하려는 것(docs/EDITING.md 1절 "시계").
 * - 빠른 단추는 앱 시계(now(), 가상 시계) 기준이다: 지금 / −1분 / +1분 / +10분 / +1시간 / 하루 전.
 *   시계를 "어제 밤 9시"에 맞춰 두었다면 "지금" 은 어제 밤 9시다.
 * - 날짜·시각 입력칸(<input type="date">·<input type="time">)으로 아무 때나 고른다. 휴대폰에서는 기기의 고르기 창이 뜬다.
 *   시각 칸은 분까지라, 칸으로 바꾸면 원래 값의 초(와 ms)는 그대로 둔다(같은 분 안의 순서가 흐트러지지 않게).
 */

type DateTimeFieldDef = Extract<Field, { kind: 'datetime' }>

const MINUTE = 60_000
const QUICK: { label: string; offset: number; testId: string }[] = [
  { label: '지금', offset: 0, testId: 'now' },
  { label: '−1분', offset: -MINUTE, testId: 'minus-1m' },
  { label: '+1분', offset: MINUTE, testId: 'plus-1m' },
  { label: '+10분', offset: 10 * MINUTE, testId: 'plus-10m' },
  { label: '+1시간', offset: 60 * MINUTE, testId: 'plus-1h' },
  { label: '하루 전', offset: -24 * 60 * MINUTE, testId: 'minus-1d' },
]

export function DateTimeField({ field, value, onChange }: { field: DateTimeFieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const ts = typeof value === 'number' && Number.isFinite(value) ? value : undefined
  // 설명 줄의 "지금" 을 10초마다 새로 그린다(시계가 흐르는 중이면 바뀐다)
  const clockNow = useNow(10_000)
  // 같은 분 안의 초·ms. 시간대의 어긋남은 분 단위라 이렇게 떼어도 된다
  const subMinute = ts === undefined ? 0 : ((ts % MINUTE) + MINUTE) % MINUTE
  const fromInputs = (date: string, time: string) => {
    const next = fromDateTimeInputs(date, time)
    if (next !== null) onChange(next + subMinute)
  }

  return (
    <div data-testid={`edit-datetime-${field.key}`}>
      <div className="mb-16 fs-30 leading-42 font-medium text-ink" data-testid="edit-datetime-text">
        {ts === undefined ? '정하지 않음' : formatFullTime(ts)}
      </div>
      <div className="flex flex-wrap gap-12">
        {QUICK.map((q) => (
          <EditChip key={q.label} data-testid={`edit-datetime-${q.testId}`} onClick={() => onChange(now() + q.offset)}>
            {q.label}
          </EditChip>
        ))}
      </div>
      <p className="mt-10 fs-23 leading-32" style={{ color: EDIT_SUB }}>
        빠른 단추는 앱 시계 기준입니다(지금 {formatClock(clockNow)}).
      </p>
      <div className="mt-16 flex gap-14">
        <input
          type="date"
          aria-label={`${field.label} 날짜`}
          className={INPUT_CLASS}
          style={INPUT_STYLE}
          value={ts === undefined ? '' : toDateInput(ts)}
          onChange={(e) => fromInputs(e.target.value, ts === undefined ? '00:00' : toTimeInput(ts))}
        />
        <input
          type="time"
          aria-label={`${field.label} 시각`}
          className={INPUT_CLASS}
          style={INPUT_STYLE}
          value={ts === undefined ? '' : toTimeInput(ts)}
          onChange={(e) => fromInputs(ts === undefined ? toDateInput(now()) : toDateInput(ts), e.target.value)}
        />
      </div>
    </div>
  )
}
