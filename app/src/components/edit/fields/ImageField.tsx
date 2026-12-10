import type { Field } from '@/components/edit/editTypes'
import { EditButton } from '@/components/edit/editParts'
import { EDIT_GRAY_BG, EDIT_SUB } from '@/components/edit/editTheme'
import { useImagePicker } from '@/components/edit/useImagePicker'
import { useImageSrc } from '@/data/images'

/*
 * 사진 필드(값 = 'img:<id>' 또는 자산 경로, 없으면 undefined). docs/EDITING.md 1절 "사진".
 * 앨범에서 고르면(pickImage) 저장소에 넣고(putImage: 긴 변 1280px 로 줄임) 참조만 값에 적는다.
 * 미리보기는 useImageSrc 로 푼 주소. 모양(shape)은 쓰이는 자리에 맞춘다: circle(동그라미) · rounded(둥근 네모, 기본) · rect(네모, 광고처럼 넓은 그림).
 * "지우기" 는 값만 비운다(그 사진을 다른 곳에서 쓰고 있을 수 있다. 아무 데서도 안 쓰는 사진은 앱을 열 때 저장소가 지운다).
 */

type ImageFieldDef = Extract<Field, { kind: 'image' }>

export function ImageField({ field, value, onChange }: { field: ImageFieldDef; value: unknown; onChange: (v: unknown) => void }) {
  const ref = typeof value === 'string' && value !== '' ? value : undefined
  const src = useImageSrc(ref)
  const { busy, choose } = useImagePicker(onChange)
  const shape = field.shape ?? 'rounded'
  const frame = shape === 'rect' ? 'h-200 w-full' : shape === 'circle' ? 'size-180 rounded-full' : 'size-180 r-24'

  return (
    <div className={shape === 'rect' ? 'flex flex-col gap-16' : 'flex items-center gap-24'} data-testid={`edit-image-${field.key}`}>
      <div className={`relative shrink-0 overflow-hidden ${frame}`} style={{ backgroundColor: EDIT_GRAY_BG }}>
        {src ? (
          <img src={src} alt="" data-testid="edit-image-preview" className={`block size-full ${shape === 'rect' ? 'object-contain' : 'object-cover'}`} />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center fs-24" style={{ color: EDIT_SUB }}>
            {ref ? '불러오는 중' : '사진 없음'}
          </span>
        )}
      </div>
      <div className="flex gap-12">
        <EditButton variant="primary" disabled={busy} onClick={() => void choose()} data-testid="edit-image-pick">
          {busy ? '넣는 중…' : '사진 고르기'}
        </EditButton>
        {ref && (
          <EditButton variant="danger" disabled={busy} onClick={() => onChange(undefined)} data-testid="edit-image-clear">
            지우기
          </EditButton>
        )}
      </div>
    </div>
  )
}
