import { useState } from 'react'
import { EditButton } from '@/components/edit/editParts'
import { EDIT_ACCENT, EDIT_SUB, TOUCH_MIN } from '@/components/edit/editTheme'
import { useImagePicker } from '@/components/edit/useImagePicker'
import { Avatar } from '@/components/ui/Avatar'
import type { AvatarSpec, AvatarTone } from '@/data/avatar'
import { isImageRef } from '@/data/images'
import { u } from '@/lib/u'

/*
 * 프로필 그림 고르기: 기본 그림 세 색(민트·파랑·보라, docs/api/ui.md "Avatar") 또는 앨범 사진.
 * avatar 필드와 사람 고르기의 "새 사람" 이 함께 쓴다.
 * 처음 받은 그림이 기본 그림(세 색)이 아니면(예시 데이터의 사진 자리 placeholder, 단체방 묶음 그림, 채널 로고, 사진)
 * "원래 그림" 으로 남겨 다른 것을 눌렀다가도 되돌아갈 수 있게 한다.
 */

const TONES: { tone: AvatarTone; label: string }[] = [
  { tone: 'mint', label: '민트' },
  { tone: 'blue', label: '파랑' },
  { tone: 'purple', label: '보라' },
]

/** 고른 표시(파란 고리)를 두른 그림 단추 하나. 누르는 자리 96 이상 */
function Choice({ spec, label, selected, onPick, testId }: { spec: AvatarSpec; label: string; selected: boolean; onPick: () => void; testId: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected}
      data-testid={testId}
      onClick={onPick}
      className="flex flex-col items-center gap-6"
      style={{ minWidth: u(TOUCH_MIN) }}
    >
      <span className="block r-30 p-5" style={{ boxShadow: selected ? `0 0 0 ${u(4)} ${EDIT_ACCENT}` : 'none' }}>
        <Avatar spec={spec} size={84} className="block" />
      </span>
      <span className="fs-22 leading-30" style={{ color: selected ? EDIT_ACCENT : EDIT_SUB }}>
        {label}
      </span>
    </button>
  )
}

function sameSpec(a: AvatarSpec, b: AvatarSpec): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

export function AvatarChooser({ value, onChange, testId = 'edit-avatar' }: { value: AvatarSpec; onChange: (spec: AvatarSpec) => void; testId?: string }) {
  // 처음 받은 그림(세 색이 아닌 것만 "원래 그림" 으로 남긴다). 시트를 여는 동안 바뀌지 않는다
  const [original] = useState(() => (value.kind === 'default' ? undefined : value))
  const { busy, choose } = useImagePicker((ref) => onChange({ kind: 'image', src: ref }))
  const isPhoto = value.kind === 'image' && isImageRef(value.src)

  return (
    <div data-testid={testId}>
      <div className="flex items-center gap-24">
        <Avatar spec={value} size={150} className="block shrink-0" testId={`${testId}-preview`} />
        <EditButton variant="primary" disabled={busy} onClick={() => void choose()} data-testid={`${testId}-photo`}>
          {busy ? '넣는 중…' : isPhoto ? '다른 사진' : '사진 고르기'}
        </EditButton>
      </div>
      <div className="mt-20 flex flex-wrap gap-16">
        {TONES.map(({ tone, label }) => (
          <Choice
            key={tone}
            spec={{ kind: 'default', tone }}
            label={label}
            selected={value.kind === 'default' && value.tone === tone}
            onPick={() => onChange({ kind: 'default', tone })}
            testId={`${testId}-tone-${tone}`}
          />
        ))}
        {original && (
          <Choice spec={original} label="원래 그림" selected={sameSpec(value, original)} onPick={() => onChange(original)} testId={`${testId}-original`} />
        )}
      </div>
    </div>
  )
}
