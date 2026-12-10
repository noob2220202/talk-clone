import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { EDIT_DANGER, EDIT_GRAY_BG, EDIT_INK, EDIT_LINE, EDIT_SUB, EDIT_YELLOW, TOUCH_MIN } from '@/components/edit/editTheme'
import { CloseIcon } from '@/components/edit/icons'
import { u } from '@/lib/u'

/*
 * 편집 시트들이 함께 쓰는 작은 부품(단추·필드 틀·칩·스위치·머리줄). 모양 값은 editTheme.ts.
 * 모든 편집 화면이 같은 부품을 써서 "단순하고 한결같게" 보이게 한다(docs/EDITING.md 3절 끝).
 */

type Variant = 'primary' | 'secondary' | 'danger'

const VARIANT_STYLE: Record<Variant, { bg: string; color: string }> = {
  primary: { bg: EDIT_YELLOW, color: EDIT_INK },
  secondary: { bg: EDIT_GRAY_BG, color: EDIT_INK },
  danger: { bg: EDIT_GRAY_BG, color: EDIT_DANGER },
}

/** 높이 96 의 단추. primary = 카톡 노랑(저장·고르기), secondary = 회색, danger = 회색 바탕 빨간 글자(삭제·지우기) */
export function EditButton({
  variant = 'secondary',
  className = '',
  style,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  const v = VARIANT_STYLE[variant]
  return (
    <button
      type="button"
      {...rest}
      className={`flex items-center justify-center gap-10 r-20 px-28 fs-29 font-semibold whitespace-nowrap disabled:opacity-40 ${className}`}
      style={{
        minHeight: u(TOUCH_MIN),
        backgroundColor: v.bg,
        color: v.color,
        ...style,
      }}
    >
      {children}
    </button>
  )
}

/**
 * 필드 하나의 틀: 이름(위) + 내용 + 설명(아래).
 * label 이 없으면 이름 줄을 그리지 않는다(켜기/끄기는 스위치 줄에 이름이 있다). dense = 목록 항목 카드 안(좌우 여백을 줄인다)
 */
export function FieldBlock({
  label,
  help,
  children,
  testId,
  dense = false,
}: {
  label?: string
  help?: string
  children: ReactNode
  testId?: string
  dense?: boolean
}) {
  return (
    <div className={dense ? 'px-24 py-14' : 'px-40 py-20'} data-testid={testId}>
      {label && (
        <div className="mb-14 fs-25 leading-34 font-medium" style={{ color: EDIT_SUB }}>
          {label}
        </div>
      )}
      {children}
      {help && (
        <p className="mt-12 fs-23 leading-32 whitespace-pre-line" style={{ color: EDIT_SUB }}>
          {help}
        </p>
      )}
    </div>
  )
}

/**
 * 고르는 칩(select, 빠른 단추). 고른 것은 노랑. 높이도 누르는 자리 기준(96) 이상.
 * role="radio" 로 주면(고르기 칸 role=radiogroup 안) 고른 것을 aria-checked 로, 아니면 눌림 단추(aria-pressed)로 알린다
 * — radiogroup 의 선택지는 radio 여야 화면 읽기 프로그램이 "n개 중 m번째, 선택됨" 으로 읽는다.
 */
export function EditChip({ selected = false, className = '', children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  const state = rest.role === 'radio' ? { 'aria-checked': selected } : { 'aria-pressed': selected }
  return (
    <button
      type="button"
      {...state}
      {...rest}
      className={`flex items-center justify-center rounded-full px-30 fs-27 font-medium whitespace-nowrap text-ink ${className}`}
      style={{
        minHeight: u(TOUCH_MIN),
        backgroundColor: selected ? EDIT_YELLOW : EDIT_GRAY_BG,
      }}
    >
      {children}
    </button>
  )
}

/** 켜기/끄기 스위치 한 줄(줄 전체가 누르는 자리) */
export function EditSwitch({ label, on, onChange, testId }: { label: string; on: boolean; onChange: (on: boolean) => void; testId?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      data-testid={testId}
      onClick={() => onChange(!on)}
      className="flex w-full items-center justify-between gap-20 text-left"
      style={{ minHeight: u(TOUCH_MIN) }}
    >
      <span className="min-w-0 fs-30 leading-42 text-ink">{label}</span>
      {/* 스위치: 바탕 88 x 52, 손잡이 지름 44 */}
      <span className="relative h-52 w-88 shrink-0 rounded-full transition-colors" style={{ backgroundColor: on ? EDIT_INK : '#cfcfcf' }}>
        <span
          className="absolute top-4 size-44 rounded-full bg-white transition-[left]"
          style={{
            left: on ? u(40) : u(4),
            boxShadow: `0 ${u(1)} ${u(3)} rgba(0,0,0,0.25)`,
          }}
        />
      </span>
    </button>
  )
}

/** 시트 머리줄: 왼쪽 제목, 오른쪽 닫기(×). 높이 96 */
export function SheetHeader({ title, onClose, closeTestId }: { title: string; onClose: () => void; closeTestId?: string }) {
  return (
    <div className="flex items-center justify-between pr-12 pl-40" style={{ minHeight: u(TOUCH_MIN) }}>
      <h2 className="min-w-0 truncate fs-34 leading-48 font-bold text-ink">{title}</h2>
      <button
        type="button"
        aria-label="닫기"
        data-testid={closeTestId}
        onClick={onClose}
        className="flex shrink-0 items-center justify-center text-ink"
        style={{ width: u(TOUCH_MIN), height: u(TOUCH_MIN) }}
      >
        <CloseIcon size={44} />
      </button>
    </div>
  )
}

/** 시트 아래에 붙어 있는 단추 줄(저장 등). 스크롤해도 늘 보이고, 제스처 바 위에 놓인다 */
export function SheetFooter({ children }: { children: ReactNode }) {
  return (
    <div
      className="sticky bottom-0 flex gap-16 bg-white px-40 pt-20"
      style={{
        paddingBottom: `calc(${u(20)} + var(--inset-bottom))`,
        boxShadow: `0 ${u(-1)} 0 ${EDIT_LINE}`,
      }}
    >
      {children}
    </div>
  )
}
