import { useMemo, useState } from 'react'
import { Virtuoso } from 'react-virtuoso'
import type { PersonPickerOptions, PersonRef } from '@/components/edit/editTypes'
import { EditButton, FieldBlock, SheetFooter, SheetHeader } from '@/components/edit/editParts'
import { EDIT_ACCENT, EDIT_GRAY_BG, EDIT_LINE, EDIT_SUB, FULL_SHEET, INPUT_CLASS, INPUT_STYLE, TOUCH_MIN } from '@/components/edit/editTheme'
import { AvatarChooser } from '@/components/edit/fields/AvatarChooser'
import { PersonLine } from '@/components/edit/fields/PersonField'
import { CheckIcon, PlusIcon } from '@/components/edit/icons'
import { FALLBACK_AVATAR, friendRef, roomPeopleOf } from '@/components/edit/people'
import { BottomSheet } from '@/components/overlay/BottomSheet'
import type { AvatarSpec } from '@/data/avatar'
import { useFriends, useMe, useMessages, useRoom } from '@/data/hooks'
import { newId } from '@/data/newId'
import { ME_ID, type Friend } from '@/data/types'
import { matchesQuery } from '@/lib/hangul'
import { u } from '@/lib/u'

/*
 * 사람 고르기(openPersonPicker). 메시지를 "누가 보냈는지", 단톡방 참여자, 게시물 쓴 사람 등을 고를 때 쓴다.
 *   - 맨 위: 찾기(이름, 초성도 된다)
 *   - "새 사람 만들기"(allowNew): 친구가 아닌 사람(이름·그림). 저장소에는 넣지 않고 PersonRef(kind 'other', id 'person-…')만 만든다.
 *     그 사람을 메시지·참여자로 저장하는 것은 부른 쪽이다.
 *   - "이 방"(roomId): 1:1 상대, 참여자(ChatRoom.members), 이 방에 글을 쓴 사람
 *   - "나"(includeMe)
 *   - 친구 전체(가나다순). 친구가 많아도 느려지지 않게 가상화 목록(react-virtuoso)으로 그린다.
 * 하나만 고르면 누르는 즉시 닫힌다. 여럿(multiple)이면 체크한 뒤 아래 "고르기".
 */

type Row =
  | { type: 'head'; key: string; label: string }
  | { type: 'person'; key: string; person: PersonRef }
  | { type: 'new'; key: string }

const ROW_H = 112

/** 이 방의 사람(나 제외): 1:1 상대 → 참여자 → 이 방에 글을 쓴 사람. 계산은 채팅방 보낼 사람 칩과 같은 roomPeopleOf(people.ts) */
function useRoomPeople(roomId: string | undefined, friends: Friend[]): PersonRef[] {
  const room = useRoom(roomId)
  const messages = useMessages(roomId)
  return useMemo(() => (roomId && room ? roomPeopleOf(room, messages, friends) : []), [roomId, room, messages, friends])
}

type PersonPickerProps = {
  open: boolean
  options: PersonPickerOptions
  onClose: () => void
  onExited: () => void
  /** 고른 사람들. 시트를 닫고 닫힘이 끝난 뒤 돌려준다(EditHost) */
  onDone: (people: PersonRef[]) => void
}

export function PersonPicker({ open, options, onClose, onExited, onDone }: PersonPickerProps) {
  const me = useMe()
  const friends = useFriends()
  const roomPeople = useRoomPeople(options.roomId, friends)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<PersonRef[]>([])
  /** 이 시트에서 새로 만든 사람(여럿 고르기일 때 목록 맨 위에 남는다) */
  const [created, setCreated] = useState<PersonRef[]>([])
  const [creating, setCreating] = useState(false)
  const multiple = options.multiple ?? false

  const rows = useMemo(() => {
    const q = query.trim()
    const match = (p: PersonRef) => q === '' || matchesQuery(p.name, q)
    const out: Row[] = []
    const section = (key: string, label: string, people: PersonRef[], count = true) => {
      const shown = people.filter(match)
      if (shown.length === 0) return
      out.push({ type: 'head', key: `head-${key}`, label: count ? `${label} ${shown.length}` : label })
      for (const p of shown) out.push({ type: 'person', key: `${key}-${p.id}`, person: p })
    }
    if (options.allowNew && q === '') out.push({ type: 'new', key: 'new' })
    section('created', '새로 만든 사람', created)
    section('room', '이 방', roomPeople)
    if (options.includeMe && me) section('me', '나', [{ id: ME_ID, name: me.name, avatar: me.avatar, kind: 'me' }], false)
    section('friend', '친구', friends.map(friendRef))
    return out
  }, [query, options.allowNew, options.includeMe, created, roomPeople, me, friends])

  // 체크 표시가 바뀌면 보이는 줄을 다시 그리게 Virtuoso 의 context 로 넘긴다
  const selectedIds = useMemo(() => new Set(selected.map((p) => p.id)), [selected])
  const pick = (person: PersonRef) => {
    if (!multiple) {
      onDone([person])
      return
    }
    setSelected((s) => (s.some((p) => p.id === person.id) ? s.filter((p) => p.id !== person.id) : [...s, person]))
  }
  const createPerson = (name: string, avatar: AvatarSpec) => {
    const person: PersonRef = { id: newId('person'), name, avatar, kind: 'other' }
    setCreating(false)
    if (!multiple) {
      onDone([person])
      return
    }
    setCreated((c) => [...c, person])
    setSelected((s) => [...s, person])
  }

  const title = options.title ?? '사람 고르기'
  return (
    <BottomSheet open={open} onClose={onClose} onExited={onExited} halfHeight={FULL_SHEET} testId="edit-person-picker">
      <div className="flex h-full flex-col">
        <div className="shrink-0">
          <SheetHeader title={creating ? '새 사람 만들기' : title} onClose={creating ? () => setCreating(false) : onClose} closeTestId="edit-person-close" />
        </div>
        {creating ? (
          <NewPersonForm onCreate={createPerson} />
        ) : (
          <>
            <div className="shrink-0 px-40 pb-16">
              <input
                type="search"
                aria-label="이름으로 찾기"
                placeholder="이름으로 찾기"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className={INPUT_CLASS}
                style={{ ...INPUT_STYLE, backgroundColor: EDIT_GRAY_BG, borderColor: EDIT_GRAY_BG }}
                data-testid="edit-person-search"
              />
            </div>
            {rows.length === 0 ? (
              <p className="px-40 py-40 text-center fs-27" style={{ color: EDIT_SUB }}>
                {query.trim() ? '찾는 사람이 없습니다' : '고를 사람이 없습니다'}
              </p>
            ) : (
              <Virtuoso
                className="min-h-0 flex-1"
                data={rows}
                context={selectedIds}
                computeItemKey={(_, row) => row.key}
                itemContent={(_, row, chosen) => {
                  if (row.type === 'head') {
                    return (
                      <div className="flex items-end px-40 pt-24 pb-8 fs-24 leading-32 font-medium" style={{ color: EDIT_SUB }} data-testid="edit-person-head">
                        {row.label}
                      </div>
                    )
                  }
                  if (row.type === 'new') {
                    return (
                      <button
                        type="button"
                        onClick={() => setCreating(true)}
                        className="flex w-full items-center gap-20 px-40 text-left"
                        style={{ minHeight: u(ROW_H) }}
                        data-testid="edit-person-new"
                      >
                        <span className="flex size-72 shrink-0 items-center justify-center rounded-full text-ink" style={{ backgroundColor: EDIT_GRAY_BG }}>
                          <PlusIcon size={40} />
                        </span>
                        <span className="fs-29 text-ink">새 사람 만들기(친구 아님)</span>
                      </button>
                    )
                  }
                  const on = chosen.has(row.person.id)
                  return (
                    <button
                      type="button"
                      onClick={() => pick(row.person)}
                      aria-pressed={multiple ? on : undefined}
                      className="flex w-full items-center gap-16 px-40 text-left"
                      style={{ minHeight: u(ROW_H) }}
                      data-testid="edit-person-row"
                      data-person-id={row.person.id}
                    >
                      <PersonLine person={row.person} />
                      {multiple && <CheckMark on={on} />}
                    </button>
                  )
                }}
              />
            )}
            {multiple && (
              <div className="shrink-0">
                <SheetFooter>
                  <EditButton variant="primary" className="flex-1" disabled={selected.length === 0} onClick={() => onDone(selected)} data-testid="edit-person-done">
                    {selected.length > 0 ? `고르기 (${selected.length})` : '고르기'}
                  </EditButton>
                </SheetFooter>
              </div>
            )}
          </>
        )}
      </div>
    </BottomSheet>
  )
}

function CheckMark({ on }: { on: boolean }) {
  return (
    <span
      className="flex size-52 shrink-0 items-center justify-center rounded-full bw-2 text-white"
      style={{ backgroundColor: on ? EDIT_ACCENT : 'transparent', borderColor: on ? EDIT_ACCENT : EDIT_LINE }}
    >
      {on && <CheckIcon size={34} />}
    </span>
  )
}

/** 친구가 아닌 새 사람: 이름(꼭) + 그림 */
function NewPersonForm({ onCreate }: { onCreate: (name: string, avatar: AvatarSpec) => void }) {
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState<AvatarSpec>(FALLBACK_AVATAR)
  const trimmed = name.trim()
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <FieldBlock label="이름">
        <input
          type="text"
          aria-label="이름"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={INPUT_CLASS}
          style={INPUT_STYLE}
          data-testid="edit-person-new-name"
        />
      </FieldBlock>
      {/* 이름표는 친구·내 프로필 시트의 같은 칸과 같은 말 */}
      <FieldBlock label="프로필 사진">
        <AvatarChooser value={avatar} onChange={setAvatar} testId="edit-person-new-avatar" />
      </FieldBlock>
      <div className="px-40 pt-20" style={{ paddingBottom: `calc(${u(20)} + var(--inset-bottom))`, minHeight: u(TOUCH_MIN) }}>
        <EditButton variant="primary" className="w-full" disabled={trimmed === ''} onClick={() => onCreate(trimmed, avatar)} data-testid="edit-person-new-create">
          만들기
        </EditButton>
      </div>
    </div>
  )
}
