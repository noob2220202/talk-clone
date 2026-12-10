import { useState, type ReactNode } from 'react'
import type { Field } from '@/components/edit/editTypes'
import { EDIT_GRAY_BG, EDIT_SUB, INPUT_CLASS, INPUT_STYLE, TOUCH_MIN } from '@/components/edit/editTheme'
import { clampNumber, parseNumberText } from '@/components/edit/formValue'
import { MinusIcon, PlusIcon } from '@/components/edit/icons'
import { u } from '@/lib/u'

/*
 * 숫자 필드: [−] [입력칸] [+]. 범위(min..max)가 있으면 옆에 적는다.
 * - − / + 는 바로 범위 안으로 맞춘다.
 * - 치는 동안에는 맞추지 않고(최소 5 인 칸에 "15" 를 치다가 "1" 에서 5 로 바뀌지 않게), 칸을 벗어날 때와 저장할 때 맞춘다.
 * - 치는 동안의 글자는 이 부품이 들고 있다(editing). 칸 밖에서는 값(value)을 그대로 보인다.
 */

type NumberFieldDef = Extract<Field, { kind: 'number' }>

export function NumberField({ field, value, onChange }: { field: NumberFieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : undefined
  const [editing, setEditing] = useState<string | null>(null)
  const shown = editing ?? (n === undefined ? '' : String(n))
  const step = (delta: number) => {
    setEditing(null)
    onChange(clampNumber((n ?? field.min ?? 0) + delta, field.min, field.max))
  }
  const range = field.min !== undefined || field.max !== undefined ? `${field.min ?? ''} ~ ${field.max ?? ''}` : undefined

  return (
    <div className="flex items-center gap-14">
      <StepButton label={`${field.label} 1 줄이기`} disabled={n !== undefined && field.min !== undefined && n <= field.min} onClick={() => step(-1)}>
        <MinusIcon size={40} />
      </StepButton>
      <input
        type="text"
        // 음수를 칠 일이 없는 칸은 숫자 자판을 띄운다(안드로이드의 숫자 자판에는 "-" 가 없을 수 있다)
        inputMode={field.min !== undefined && field.min >= 0 ? 'numeric' : 'text'}
        aria-label={field.label}
        data-testid={`edit-number-${field.key}`}
        className={`${INPUT_CLASS} text-center`}
        style={{ ...INPUT_STYLE, width: u(220), flex: 'none' }}
        value={shown}
        onFocus={() => setEditing(shown)}
        onChange={(e) => {
          setEditing(e.target.value)
          const parsed = parseNumberText(e.target.value)
          if (parsed !== null) onChange(parsed)
        }}
        onBlur={() => {
          setEditing(null)
          if (n === undefined) return
          const clamped = clampNumber(n, field.min, field.max)
          if (clamped !== n) onChange(clamped)
        }}
      />
      <StepButton label={`${field.label} 1 늘리기`} disabled={n !== undefined && field.max !== undefined && n >= field.max} onClick={() => step(1)}>
        <PlusIcon size={40} />
      </StepButton>
      {range && (
        <span className="fs-24 whitespace-nowrap" style={{ color: EDIT_SUB }}>
          {range}
        </span>
      )}
    </div>
  )
}

function StepButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex shrink-0 items-center justify-center r-16 text-ink disabled:opacity-30"
      style={{ width: u(TOUCH_MIN), height: u(TOUCH_MIN), backgroundColor: EDIT_GRAY_BG }}
    >
      {children}
    </button>
  )
}
