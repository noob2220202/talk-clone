import type { Field } from '@/components/edit/editTypes'
import { EditChip, EditSwitch } from '@/components/edit/editParts'
import { EDIT_ACCENT, EDIT_LINE, EDIT_SUB, INPUT_CLASS, INPUT_STYLE, TOUCH_MIN } from '@/components/edit/editTheme'
import { toHexColor } from '@/components/edit/formValue'
import { u } from '@/lib/u'

/*
 * 글자·켜기/끄기·고르기·색 필드. 값은 받은 그대로 보이고, 바꾼 값은 onChange 로 넘긴다(시트가 들고 있다).
 */

type FieldOf<K extends Field['kind']> = Extract<Field, { kind: K }>
type Props<K extends Field['kind']> = { field: FieldOf<K>; value: unknown; onChange: (v: unknown) => void }

/** 여러 줄 입력칸의 높이: 처음 3줄, 글이 길어지면 8줄까지 늘어난다(그 뒤로는 칸 안에서 스크롤) */
const LINE_H = 44
const MULTILINE_PAD = 20

export function TextField({ field, value, onChange }: Props<'text'>) {
  const text = typeof value === 'string' ? value : typeof value === 'number' ? String(value) : ''
  if (field.multiline) {
    return (
      <textarea
        aria-label={field.label}
        placeholder={field.placeholder}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        // field-sizing: content = 글 길이에 맞춰 칸이 늘어난다(Chrome 123+. 안 되는 곳에서는 3줄 칸 + 스크롤)
        rows={3}
        data-testid={`edit-text-${field.key}`}
        className={`${INPUT_CLASS} field-sizing-content resize-none`}
        style={{
          ...INPUT_STYLE,
          paddingTop: u(MULTILINE_PAD),
          paddingBottom: u(MULTILINE_PAD),
          minHeight: u(LINE_H * 3 + MULTILINE_PAD * 2),
          maxHeight: u(LINE_H * 8 + MULTILINE_PAD * 2),
        }}
      />
    )
  }
  return (
    <input
      type="text"
      aria-label={field.label}
      placeholder={field.placeholder}
      value={text}
      onChange={(e) => onChange(e.target.value)}
      className={INPUT_CLASS}
      style={INPUT_STYLE}
      data-testid={`edit-text-${field.key}`}
    />
  )
}

export function ToggleField({ field, value, onChange }: Props<'toggle'>) {
  return <EditSwitch label={field.label} on={value === true} onChange={onChange} testId={`edit-toggle-${field.key}`} />
}

/** 그림 선택지 한 칸의 그림 크기(u). 칸(누르는 자리)은 TOUCH_MIN 이상 — 사람 고르기의 기본 그림 칸(AvatarChooser)과 같은 꼴 */
const OPTION_IMAGE = 120

export function SelectField({ field, value, onChange }: Props<'select'>) {
  // 그림이 있는 선택지가 하나라도 있으면 모두 그림 + 이름 칸으로(그림 없는 선택지는 빈 회색 칸)
  if (field.options.some((o) => o.image !== undefined)) {
    return (
      <div className="flex flex-wrap gap-24" role="radiogroup" aria-label={field.label}>
        {field.options.map((o) => {
          const selected = value === o.value
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={o.label}
              onClick={() => onChange(o.value)}
              data-testid={`edit-select-${field.key}-${o.value}`}
              className="flex flex-col items-center gap-6"
              style={{ minWidth: u(TOUCH_MIN) }}
            >
              <span className="block r-24 p-5" style={{ boxShadow: selected ? `0 0 0 ${u(4)} ${EDIT_ACCENT}` : 'none' }}>
                {o.image === undefined ? (
                  <span className="block r-20" style={{ width: u(OPTION_IMAGE), height: u(OPTION_IMAGE), backgroundColor: EDIT_LINE }} />
                ) : (
                  <img src={o.image} alt="" className="block object-contain" style={{ width: u(OPTION_IMAGE), height: u(OPTION_IMAGE) }} />
                )}
              </span>
              <span className="fs-22 leading-30" style={{ color: selected ? EDIT_ACCENT : EDIT_SUB }}>
                {o.label}
              </span>
            </button>
          )
        })}
      </div>
    )
  }
  return (
    <div className="flex flex-wrap gap-12" role="radiogroup" aria-label={field.label}>
      {field.options.map((o) => (
        <EditChip key={o.value} role="radio" selected={value === o.value} onClick={() => onChange(o.value)} data-testid={`edit-select-${field.key}-${o.value}`}>
          {o.label}
        </EditChip>
      ))}
    </div>
  )
}

/** 자주 쓸 만한 색(정한 값): 흰색, 카톡 글자 검정, 카톡 노랑, 편집 파랑, 빨강, 초록, 보라, 회색 바탕 */
const SWATCHES = ['#ffffff', '#191919', '#fee500', '#2f7cf6', '#e5372a', '#3bb273', '#8e6fd8', '#f2f2f2']

export function ColorField({ field, value, onChange }: Props<'color'>) {
  const hex = toHexColor(value)
  return (
    <div className="flex flex-col gap-16">
      <div className="flex flex-wrap gap-12">
        {SWATCHES.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={c}
            aria-pressed={hex === c}
            onClick={() => onChange(c)}
            className="flex items-center justify-center"
            style={{ width: u(TOUCH_MIN), height: u(TOUCH_MIN) }}
          >
            <span
              className="block size-64 rounded-full bw-2"
              style={{
                backgroundColor: c,
                borderColor: EDIT_LINE,
                boxShadow: hex === c ? `0 0 0 ${u(4)} #ffffff, 0 0 0 ${u(8)} ${EDIT_ACCENT}` : 'none',
              }}
            />
          </button>
        ))}
      </div>
      <label className="flex items-center gap-20" style={{ minHeight: u(TOUCH_MIN) }}>
        {/* 기기의 색 고르기 창을 여는 칸. 고른 색은 '#rrggbb' */}
        <input
          type="color"
          aria-label={`${field.label} 직접 고르기`}
          value={hex ?? '#000000'}
          onChange={(e) => onChange(e.target.value)}
          className="block h-80 w-120 shrink-0 cursor-pointer r-12 bw-2 bg-white p-4"
          style={{ borderColor: EDIT_LINE }}
        />
        <span className="fs-27 text-ink">직접 고르기</span>
        <span className="ml-auto fs-25 tabular-nums" style={{ color: EDIT_SUB }}>
          {typeof value === 'string' && value !== '' ? value : '정하지 않음'}
        </span>
      </label>
    </div>
  )
}
