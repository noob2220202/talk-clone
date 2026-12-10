import { useState, type ReactNode } from 'react'
import type { Field } from '@/components/edit/editTypes'
import { EditButton, FieldBlock } from '@/components/edit/editParts'
import { EDIT_DANGER, EDIT_INK, EDIT_LINE, EDIT_SUB, TOUCH_MIN } from '@/components/edit/editTheme'
import { AvatarChooser } from '@/components/edit/fields/AvatarChooser'
import { DateTimeField } from '@/components/edit/fields/DateTimeField'
import { ImageField } from '@/components/edit/fields/ImageField'
import { NumberField } from '@/components/edit/fields/NumberField'
import { PersonField } from '@/components/edit/fields/PersonField'
import { ColorField, SelectField, TextField, ToggleField } from '@/components/edit/fields/SimpleFields'
import { asList, getAt, listAdd, listMove, listRemove, listReplace, setAt } from '@/components/edit/formValue'
import { isAvatarSpec } from '@/components/edit/guards'
import { ArrowDownIcon, ArrowUpIcon, CloseIcon, PlusIcon } from '@/components/edit/icons'
import { u } from '@/lib/u'

/*
 * 편집 시트의 본문: 필드 목록대로 입력 부품을 그린다. 값은 시트가 들고 있고(EditSheet), 여기는 key 로 그 안의 칸을 읽고 고친다.
 *
 * 고치기는 "앞 값 → 새 값" 함수(update)로 넘긴다. 왜: 사진 고르기처럼 기다렸다 고치는 필드가 있다. 기다리는 동안 다른 칸을
 * 고쳤다면, 그린 때의 값에 덮어쓰면 그 고침이 사라진다. 함수로 넘기면 늘 가장 새 값 위에 고친다.
 * 목록(list)의 항목 안 필드도 같은 방식으로 "목록 → 그 항목 → 그 칸" 까지 이어 고친다.
 */

export type FormUpdate = (fn: (prev: unknown) => unknown) => void

type EditFormProps = {
  fields: readonly Field[]
  value: unknown
  update: FormUpdate
  /** 목록 항목 카드 안(좌우 여백을 줄인다) */
  dense?: boolean
}

export function EditForm({ fields, value, update, dense = false }: EditFormProps) {
  return (
    <>
      {fields.map((field, i) => (
        <FieldRow
          key={`${i}-${field.kind}-${field.key}`}
          field={field}
          value={getAt(value, field.key)}
          dense={dense}
          update={(fn) => update((prev) => setAt(prev, field.key, fn(getAt(prev, field.key))))}
        />
      ))}
    </>
  )
}

function FieldRow({ field, value, update, dense }: { field: Field; value: unknown; update: FormUpdate; dense: boolean }) {
  return (
    // 켜기/끄기는 스위치 줄에 이름이 있으므로 위 이름 줄을 그리지 않는다
    <FieldBlock label={field.kind === 'toggle' ? undefined : field.label} help={field.help} dense={dense} testId={`edit-field-${field.key || field.kind}`}>
      <FieldInput field={field} value={value} update={update} />
    </FieldBlock>
  )
}

function FieldInput({ field, value, update }: { field: Field; value: unknown; update: FormUpdate }) {
  const onChange = (v: unknown) => update(() => v)
  switch (field.kind) {
    case 'text':
      return <TextField field={field} value={value} onChange={onChange} />
    case 'number':
      return <NumberField field={field} value={value} onChange={onChange} />
    case 'toggle':
      return <ToggleField field={field} value={value} onChange={onChange} />
    case 'select':
      return <SelectField field={field} value={value} onChange={onChange} />
    case 'datetime':
      return <DateTimeField field={field} value={value} onChange={onChange} />
    case 'image':
      return <ImageField field={field} value={value} onChange={onChange} />
    case 'avatar':
      // 모양이 틀린 값(없음 등)은 기본 그림(민트)으로 보인다. 고르기 전에는 값을 바꾸지 않는다
      return (
        <AvatarChooser
          value={isAvatarSpec(value) ? value : { kind: 'default', tone: 'mint' }}
          onChange={onChange}
          testId={field.key ? `edit-avatar-${field.key}` : 'edit-avatar'}
        />
      )
    case 'person':
      return <PersonField field={field} value={value} onChange={onChange} />
    case 'color':
      return <ColorField field={field} value={value} onChange={onChange} />
    case 'list':
      return <ListField field={field} value={value} update={update} />
  }
}

type ListFieldDef = Extract<Field, { kind: 'list' }>

/**
 * 목록 항목의 React key. 항목에 id 가 있다는 보장이 없어 순서 번호를 key 로 쓰면, 순서를 바꿀 때 항목 안의 부품 상태
 * (치는 중인 숫자, 아바타 고르기의 "원래 그림")가 다른 항목에 붙는다. 그래서 더하기·빼기·옮기기 때 key 도 같이 옮긴다.
 */
function useListKeys(length: number) {
  const [state, setState] = useState(() => ({ keys: Array.from({ length }, (_, i) => i), next: length }))
  // 이 부품 밖에서 길이가 바뀐 경우(보통은 없다)에는 모자란 key 를 새 번호로 채운다
  const keys = state.keys.length === length ? state.keys : Array.from({ length }, (_, i) => state.keys[i] ?? state.next + i)
  return {
    keys,
    add: () => setState((s) => ({ keys: [...s.keys, s.next], next: s.next + 1 })),
    remove: (index: number) => setState((s) => ({ ...s, keys: listRemove(s.keys, index) })),
    move: (from: number, to: number) => setState((s) => ({ ...s, keys: listMove(s.keys, from, to) })),
  }
}

function ListField({ field, value, update }: { field: ListFieldDef; value: unknown; update: FormUpdate }) {
  const list = asList(value)
  const { keys, add, remove, move } = useListKeys(list.length)
  // 칸 수 끝(max)이 있으면 다 찼을 때 "추가" 를 끈다. 저장 값에 이미 더 많이 들어 있어도(옛 값) 지우기는 그대로 된다
  const full = field.max !== undefined && list.length >= field.max
  const moveItem = (from: number, to: number) => {
    move(from, to)
    update((prev) => listMove(asList(prev), from, to))
  }

  return (
    <div className="flex flex-col gap-16" data-testid={`edit-list-${field.key}`}>
      {list.length === 0 && (
        <p className="fs-26 leading-36" style={{ color: EDIT_SUB }}>
          항목이 없습니다
        </p>
      )}
      {list.map((item, i) => (
        <div key={keys[i]} className="r-20 bw-2" style={{ borderColor: EDIT_LINE }} data-testid="edit-list-item">
          <div className="flex items-center pr-4 pl-24" style={{ minHeight: u(TOUCH_MIN) }}>
            <span className="mr-auto fs-27 font-semibold text-ink">{i + 1}</span>
            <IconButton label={`${i + 1}번 위로`} disabled={i === 0} onClick={() => moveItem(i, i - 1)} testId="edit-list-up">
              <ArrowUpIcon size={38} />
            </IconButton>
            <IconButton label={`${i + 1}번 아래로`} disabled={i === list.length - 1} onClick={() => moveItem(i, i + 1)} testId="edit-list-down">
              <ArrowDownIcon size={38} />
            </IconButton>
            <IconButton
              label={`${i + 1}번 지우기`}
              danger
              onClick={() => {
                remove(i)
                update((prev) => listRemove(asList(prev), i))
              }}
              testId="edit-list-remove"
            >
              <CloseIcon size={38} />
            </IconButton>
          </div>
          <EditForm
            fields={field.item}
            value={item}
            dense
            update={(fn) =>
              update((prev) => {
                const current = asList(prev)
                return listReplace(current, i, fn(current[i]))
              })
            }
          />
        </div>
      ))}
      <EditButton
        disabled={full}
        onClick={() => {
          // 새 항목은 고치기 함수 밖에서 만든다(고치기 함수는 개발 모드에서 두 번 불릴 수 있다 — newItem 이 매번 다른 값을 낼 수 있다)
          const item = field.newItem()
          add()
          update((prev) => listAdd(asList(prev), item))
        }}
        data-testid="edit-list-add"
      >
        <PlusIcon size={34} />
        추가
        {field.max !== undefined && (
          <span className="fs-25 font-medium" data-testid="edit-list-room">
            {full ? `(${field.max}칸 다 참)` : `(${field.max - list.length}칸 남음)`}
          </span>
        )}
      </EditButton>
    </div>
  )
}

function IconButton({
  label,
  disabled = false,
  danger = false,
  onClick,
  testId,
  children,
}: {
  label: string
  disabled?: boolean
  danger?: boolean
  onClick: () => void
  testId?: string
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      data-testid={testId}
      className="flex shrink-0 items-center justify-center disabled:opacity-25"
      style={{ width: u(TOUCH_MIN), height: u(TOUCH_MIN), color: danger ? EDIT_DANGER : EDIT_INK }}
    >
      {children}
    </button>
  )
}
