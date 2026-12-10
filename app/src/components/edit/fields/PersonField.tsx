import type { Field, PersonRef } from '@/components/edit/editTypes'
import { EditButton } from '@/components/edit/editParts'
import { openPersonPicker } from '@/components/edit/editSheets'
import { EDIT_GRAY_BG, EDIT_SUB, TOUCH_MIN } from '@/components/edit/editTheme'
import { isPersonRef } from '@/components/edit/guards'
import { CloseIcon, PlusIcon } from '@/components/edit/icons'
import { Avatar } from '@/components/ui/Avatar'
import { u } from '@/lib/u'

/*
 * 사람 필드(값 = PersonRef, multiple 이면 PersonRef[]). 고른 사람을 보이고, 단추로 사람 고르기 시트(openPersonPicker)를 연다.
 * - 하나: "고르기"/"바꾸기" → 고른 사람으로 바꾼다.
 * - 여럿: "사람 더하기" → 고른 사람들을 끝에 더한다(이미 있는 사람은 빼고). 줄마다 × 로 뺀다.
 */

type PersonFieldDef = Extract<Field, { kind: 'person' }>

const KIND_LABEL: Record<PersonRef['kind'], string> = { me: '나', friend: '친구', other: '친구 아님' }

/** 사람 한 줄(그림 + 이름 + 종류). 사람 고르기 시트도 같은 모양을 쓴다 */
export function PersonLine({ person, size = 72 }: { person: PersonRef; size?: number }) {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-20">
      <Avatar spec={person.avatar} size={size} />
      <span className="min-w-0 flex-1">
        <span className="block truncate fs-29 leading-40 text-ink">{person.name || '(이름 없음)'}</span>
        <span className="block fs-22 leading-30" style={{ color: EDIT_SUB }}>
          {KIND_LABEL[person.kind]}
        </span>
      </span>
    </span>
  )
}

export function PersonField({ field, value, onChange }: { field: PersonFieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const people: PersonRef[] = field.multiple ? (Array.isArray(value) ? value.filter(isPersonRef) : []) : isPersonRef(value) ? [value] : []

  const pick = async () => {
    const picked = await openPersonPicker({
      multiple: field.multiple,
      includeMe: field.includeMe,
      allowNew: field.allowNew,
      roomId: field.roomId,
      title: field.label,
    })
    if (!picked || picked.length === 0) return
    if (!field.multiple) {
      onChange(picked[0])
      return
    }
    const have = new Set(people.map((p) => p.id))
    onChange([...people, ...picked.filter((p) => !have.has(p.id))])
  }

  return (
    <div className="flex flex-col gap-12" data-testid={`edit-person-${field.key}`}>
      {people.length === 0 && (
        <p className="fs-26 leading-36" style={{ color: EDIT_SUB }}>
          고른 사람이 없습니다
        </p>
      )}
      {people.map((p) => (
        <div key={p.id} className="flex items-center gap-12 r-20 pl-20" style={{ minHeight: u(TOUCH_MIN), backgroundColor: EDIT_GRAY_BG }}>
          <PersonLine person={p} size={64} />
          {field.multiple && (
            <button
              type="button"
              aria-label={`${p.name} 빼기`}
              onClick={() => onChange(people.filter((x) => x.id !== p.id))}
              className="flex shrink-0 items-center justify-center text-ink"
              style={{ width: u(TOUCH_MIN), height: u(TOUCH_MIN) }}
            >
              <CloseIcon size={36} />
            </button>
          )}
        </div>
      ))}
      <EditButton onClick={() => void pick()} data-testid={`edit-person-${field.key}-pick`}>
        {field.multiple ? (
          <>
            <PlusIcon size={34} />
            사람 더하기
          </>
        ) : people.length > 0 ? (
          '바꾸기'
        ) : (
          '고르기'
        )}
      </EditButton>
    </div>
  )
}
