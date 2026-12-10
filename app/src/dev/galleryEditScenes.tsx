import { useEffect, useState, type ReactNode } from 'react'
import { Virtuoso } from 'react-virtuoso'
import { EditAddButton } from '@/components/edit/EditAddButton'
import { Editable } from '@/components/edit/Editable'
import { setEditMode } from '@/components/edit/editMode'
import { confirmEdit, openClockSheet, openEditMenu, openEditSheet, openPersonPicker } from '@/components/edit/editSheets'
import { EDIT_SUB } from '@/components/edit/editTheme'
import type { Field } from '@/components/edit/editTypes'
import { EditTrigger } from '@/components/edit/EditTrigger'
import { toast } from '@/components/overlay/toast'
import { Avatar } from '@/components/ui/Avatar'
import { Pressable } from '@/components/ui/Pressable'
import { now } from '@/lib/clock'

/*
 * 편집 부품 확인 장면(dev/gallery?item=edit-…). 갤러리(dev/Gallery.tsx)가 galleryEditList.ts 의 목록(EDIT_SCENES)을 그대로 더한다.
 * 시트 장면은 열린 채로 시작한다. 닫은 뒤에는 왼쪽 위 "다시 열기". 저장하면 저장한 값을 알림으로 보인다.
 * 예시 값은 지금의 더미(홍길동)를 쓴다.
 */

/**
 * 장면이 보일 때 open 을 한 번 부른다. StrictMode 의 효과 두 번 실행(붙임 → 뗌 → 붙임)에도 한 번만 열리도록
 * 첫 효과의 예약은 정리에서 취소된다. editMode 면 장면이 보이는 동안 편집 모드를 켠다.
 */
function useOpenOnMount(open: (() => void) | undefined, editMode: boolean) {
  useEffect(() => {
    if (editMode) setEditMode(true)
    const id = window.setTimeout(() => open?.(), 0)
    return () => {
      window.clearTimeout(id)
      if (editMode) setEditMode(false)
    }
  }, [open, editMode])
}

function SceneFrame({ open, editMode = false, children }: { open?: () => void; editMode?: boolean; children?: ReactNode }) {
  useOpenOnMount(open, editMode)
  return (
    <>
      {open && (
        <button type="button" data-testid="reopen" onClick={open} className="absolute top-60 left-30 fs-26 text-ink underline">
          다시 열기
        </button>
      )}
      {children}
    </>
  )
}

const showSaved = (v: unknown) => {
  toast(`저장: ${JSON.stringify(v).slice(0, 120)}`, 3000)
}

/** 필드 하나(또는 몇 개)짜리 시트 */
function fieldSheet(title: string, value: Record<string, unknown>, fields: Field[]) {
  return () => openEditSheet({ title, value, fields, onSave: showSaved, testId: 'edit-sheet' })
}

const OPEN_TEXT = fieldSheet(
  '글자',
  { name: '홍길동', text: '첫 줄\n둘째 줄' },
  [
    { kind: 'text', key: 'name', label: '이름', placeholder: '이름' },
    { kind: 'text', key: 'text', label: '본문(여러 줄)', multiline: true, help: '줄바꿈이 그대로 저장됩니다.' },
  ],
)
const OPEN_NUMBER = fieldSheet('숫자', { unread: 3, count: -2 }, [
  { kind: 'number', key: 'unread', label: '안 읽은 수(0~999)', min: 0, max: 999 },
  { kind: 'number', key: 'count', label: '범위 없음' },
])
const OPEN_TOGGLE = fieldSheet('켜기/끄기', { muted: true, updated: false }, [
  { kind: 'toggle', key: 'muted', label: '알림 끔' },
  { kind: 'toggle', key: 'updated', label: '업데이트 프로필 표시', help: '켜면 친구 탭 "업데이트한 프로필" 에 나옵니다.' },
])
const OPEN_SELECT = fieldSheet('고르기', { kind: 'group' }, [
  {
    kind: 'select',
    key: 'kind',
    label: '방 종류',
    options: [
      { value: 'direct', label: '1:1' },
      { value: 'group', label: '단체' },
      { value: 'team', label: '팀채팅' },
      { value: 'channel', label: '채널' },
    ],
  },
])
const OPEN_DATETIME = () =>
  openEditSheet({
    title: '시각',
    value: { createdAt: now() - 3 * 60_000 },
    fields: [{ kind: 'datetime', key: 'createdAt', label: '보낸 시각' }],
    onSave: showSaved,
  })
const OPEN_IMAGE = fieldSheet('사진', {}, [
  { kind: 'image', key: 'photo', label: '사진(둥근 네모)' },
  { kind: 'image', key: 'round', label: '사진(동그라미)', shape: 'circle' },
  { kind: 'image', key: 'banner', label: '광고 그림(넓은 네모)', shape: 'rect' },
])
const OPEN_AVATAR = fieldSheet('프로필 그림', { avatar: { kind: 'default', tone: 'blue' }, old: { kind: 'placeholder', hue: 30 } }, [
  { kind: 'avatar', key: 'avatar', label: '프로필 사진' },
  { kind: 'avatar', key: 'old', label: '원래 그림이 있는 경우(예시 데이터의 사진 자리)' },
])
const OPEN_PERSON = fieldSheet('사람', { sender: { id: 'me', name: '나', avatar: { kind: 'default', tone: 'mint' }, kind: 'me' }, members: [] }, [
  { kind: 'person', key: 'sender', label: '보낸 사람', includeMe: true, allowNew: true },
  { kind: 'person', key: 'members', label: '참여자(여럿)', multiple: true, allowNew: true },
])
const OPEN_COLOR = fieldSheet('색', { bg: '#fee500' }, [{ kind: 'color', key: 'bg', label: '바탕색' }])
const OPEN_LIST = fieldSheet(
  '목록',
  {
    cards: [
      { title: '첫 광고', color: '#fee500' },
      { title: '둘째 광고', color: '#2f7cf6' },
    ],
    queries: ['날씨', '맛집'],
  },
  [
    {
      kind: 'list',
      key: 'cards',
      label: '광고 카드',
      item: [
        { kind: 'text', key: 'title', label: '문구' },
        { kind: 'color', key: 'color', label: '바탕색' },
      ],
      newItem: () => ({ title: '새 광고', color: '#ffffff' }),
    },
    { kind: 'list', key: 'queries', label: '최근 검색어(글자 목록)', item: [{ kind: 'text', key: '', label: '검색어' }], newItem: () => '' },
  ],
)

const OPEN_ALL = () =>
  openEditSheet({
    title: '모든 필드',
    value: {
      name: '홍길동',
      body: '안녕하세요',
      unread: 2,
      muted: false,
      kind: 'direct',
      createdAt: now(),
      photo: undefined,
      avatar: { kind: 'default', tone: 'purple' },
      sender: undefined,
      color: '#2f7cf6',
      reactions: [{ kind: 'heart', count: 1 }],
    },
    fields: [
      { kind: 'text', key: 'name', label: '이름' },
      { kind: 'text', key: 'body', label: '본문', multiline: true },
      { kind: 'number', key: 'unread', label: '안 읽은 수', min: 0, max: 999 },
      { kind: 'toggle', key: 'muted', label: '알림 끔' },
      {
        kind: 'select',
        key: 'kind',
        label: '종류',
        options: [
          { value: 'direct', label: '1:1' },
          { value: 'group', label: '단체' },
        ],
      },
      { kind: 'datetime', key: 'createdAt', label: '시각' },
      { kind: 'image', key: 'photo', label: '사진' },
      { kind: 'avatar', key: 'avatar', label: '프로필 그림' },
      { kind: 'person', key: 'sender', label: '보낸 사람', includeMe: true },
      { kind: 'color', key: 'color', label: '색' },
      {
        kind: 'list',
        key: 'reactions',
        label: '공감',
        item: [
          {
            kind: 'select',
            key: 'kind',
            label: '종류',
            options: [
              { value: 'heart', label: '하트' },
              { value: 'laugh', label: '웃음' },
            ],
          },
          { kind: 'number', key: 'count', label: '수', min: 1, max: 99 },
        ],
        newItem: () => ({ kind: 'heart', count: 1 }),
      },
    ],
    onSave: showSaved,
    onDelete: () => {
      toast('삭제했습니다(장면)')
    },
    actions: [{ label: '들어가기(장면)', onPress: (v) => toast(`들어가기: ${v.name}`) }],
    deleteMessage: '이 항목을 지웁니다(장면이라 실제로 지우지는 않습니다).',
  })

const OPEN_PERSON_PICKER = () => {
  void openPersonPicker({ includeMe: true, allowNew: true }).then((r) => toast(r ? `고름: ${r.map((p) => p.name).join(', ')}` : '취소'))
}
const OPEN_PERSON_PICKER_MULTI = () => {
  void openPersonPicker({ multiple: true, includeMe: true, allowNew: true, title: '참여자 고르기' }).then((r) =>
    toast(r ? `고름: ${r.map((p) => p.name).join(', ')}` : '취소'),
  )
}
const OPEN_CONFIRM = () => {
  void confirmEdit({ title: '모두 지우기', message: '친구·채팅방·메시지가 모두 지워집니다. 되돌릴 수 없습니다.', confirmLabel: '지우기' }).then((ok) =>
    toast(ok ? '확인을 눌렀습니다' : '취소했습니다'),
  )
}

export function EditPillScene() {
  return (
    <SceneFrame editMode>
      <EditAddButton label="추가(장면)" onPress={() => toast('+ 를 눌렀습니다')} />
    </SceneFrame>
  )
}
export const EditMenuScene = () => <SceneFrame open={openEditMenu} editMode />
export const EditTextScene = () => <SceneFrame open={OPEN_TEXT} />
export const EditNumberScene = () => <SceneFrame open={OPEN_NUMBER} />
export const EditToggleScene = () => <SceneFrame open={OPEN_TOGGLE} />
export const EditSelectScene = () => <SceneFrame open={OPEN_SELECT} />
export const EditDateTimeScene = () => <SceneFrame open={OPEN_DATETIME} />
export const EditImageScene = () => <SceneFrame open={OPEN_IMAGE} />
export const EditAvatarScene = () => <SceneFrame open={OPEN_AVATAR} />
export const EditPersonFieldScene = () => <SceneFrame open={OPEN_PERSON} />
export const EditColorScene = () => <SceneFrame open={OPEN_COLOR} />
export const EditListScene = () => <SceneFrame open={OPEN_LIST} />
export const EditAllScene = () => <SceneFrame open={OPEN_ALL} />
export const EditClockScene = () => <SceneFrame open={openClockSheet} />
export const EditPersonScene = () => <SceneFrame open={OPEN_PERSON_PICKER} />
export const EditPersonMultiScene = () => <SceneFrame open={OPEN_PERSON_PICKER_MULTI} />
export const EditConfirmScene = () => <SceneFrame open={OPEN_CONFIRM} />

const ROWS = Array.from({ length: 40 }, (_, i) => i + 1)

/** Editable(tap·badge)·EditTrigger·"+" 를 한 화면에. 가상화 목록(react-virtuoso)의 줄에서도 연필이 붙는지 본다 */
export function EditEditableScene() {
  const [log, setLog] = useState('')
  return (
    <SceneFrame editMode>
      <div className="absolute inset-0 flex flex-col pt-100">
        <EditTrigger>
          <h1 className="px-30 fs-41 leading-56 font-bold text-ink" data-testid="edit-scene-title">
            제목(빠르게 3번)
          </h1>
        </EditTrigger>
        <Editable onEdit={() => setLog('tap: 글 편집')}>
          <p className="mx-30 mt-20 fs-30 leading-44 text-ink" onClick={() => setLog('원래 동작: 글')} data-testid="edit-scene-tap">
            누르면 편집(tap)
          </p>
        </Editable>
        <Editable mode="badge" label="줄" onEdit={() => setLog('badge: 줄 편집')} testId="edit-scene-pencil">
          <div className="relative mt-20 h-120">
            <Pressable shape="rect" className="absolute inset-0" onClick={() => setLog('원래 동작: 줄')} data-testid="edit-scene-row" aria-label="줄">
              <span />
            </Pressable>
            <div className="pointer-events-none absolute inset-0 flex items-center gap-24 px-30">
              <Avatar spec={{ kind: 'default', tone: 'blue' }} size={90} />
              <span className="fs-30 text-ink">홍길동(badge, 누르면 원래 동작)</span>
            </div>
          </div>
        </Editable>
        <p className="px-30 py-12 fs-25" style={{ color: EDIT_SUB }} data-testid="edit-scene-log">
          {log || '눌러 보세요'}
        </p>
        <Virtuoso
          className="min-h-0 flex-1"
          data={ROWS}
          itemContent={(_, n) => (
            <Editable mode="badge" label={`${n}번 줄`} onEdit={() => setLog(`badge: ${n}번 줄 편집`)}>
              <div className="relative h-110">
                <button type="button" className="absolute inset-0" onClick={() => setLog(`원래 동작: ${n}번 줄`)} aria-label={`${n}번 줄`} />
                <span className="pointer-events-none absolute inset-y-0 left-30 flex items-center fs-29 text-ink">가상화 목록 {n}번 줄</span>
              </div>
            </Editable>
          )}
        />
        <EditAddButton label="추가(장면)" onPress={() => setLog('+ 를 눌렀습니다')} />
      </div>
    </SceneFrame>
  )
}
