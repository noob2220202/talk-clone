import type { InputHTMLAttributes } from 'react'
import { u } from '@/lib/u'
import { ClearIcon } from '@/screens/friend-add/icons'
import { PressFade } from '@/screens/friend-add/PressFade'

/*
 * "연락처로 추가" 의 밑줄 입력칸 한 줄(전화번호 · 친구 이름). 기준: video1 t035·t042·t043·t046(영상이라 ±2).
 *
 * 한 줄 = 높이 105, 맨 아래 2 가 밑줄. 세 줄(국가·전화번호·이름)의 밑줄 가운데 y 269.5 / 374.5 / 479.5 로 간격 105.
 *   - 글자 30.25u(textfit: 자리표시 "전화번호" 29.7 · "친구 이름" 30.6 의 사이. 입력한 글자도 같은 크기).
 *     줄 상자(40) 윗변이 줄 위에서 40.25 → 잉크 가운데가 기준(t035·t040 잉크 317..343 · 422..448)과 0.5 안.
 *   - 글자 시작 x 31.5: 기준 잉크의 왼쪽 끝 "전" 35 · "친" 33(우리 글꼴은 같은 상자에서 33 · 32)에 맞춘 값.
 *     커서도 이 자리에 선다(기준 커서 x 31..34, 두께 4 는 시스템이 그려서 재현하지 않는다).
 *   - 밑줄 색: 포커스 없음 #cbcbcb, 포커스 #666666. 입력이 막혀도(결과 카드가 뜬 뒤) 포커스 없음과 같다
 *     (원본 프레임에서 잰 번진 화소의 합이 연한 밑줄 t035·t040 110~120, 막힌 밑줄 t045·t046·t066 108~120 으로 같음).
 *     영상에서 선이 번져 두께는 못 쟀다. 두께 2 로 두고 번진 화소의 합(105·307)이 같아지는 색을 골랐다(명세 1.3).
 *   - 자리표시 글자 #8a8a8a, 입력한 글자 #191919, 막힘 #c3c3c3.
 *   - 커서: 파랑 #146bc1(커서 모양·깜빡임은 시스템이 그린다. 색만 정한다).
 *   - ⓧ(지우기): 포커스된 칸에 글자가 있을 때 그 칸에만 보인다(t042·t043·t055·t056). 원 가운데 = 밑줄 가운데 − 46, x 666.5.
 *     눌렀을 때의 결과는 기준에서 확인되지 않아(명세 7절) 눌림만 보이고 아무 일도 하지 않는다.
 */

/** 입력칸 쪽에 그대로 넘기는 속성(종류·키보드 힌트·최대 길이 등) */
type NativeInputProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'inputMode' | 'enterKeyHint' | 'maxLength' | 'autoFocus' | 'autoComplete'
>

type ContactFieldProps = NativeInputProps & {
  value: string
  onChange: (value: string) => void
  placeholder: string
  focused: boolean
  disabled: boolean
  onFocus: () => void
  onBlur: () => void
  /** 위치: 이 줄의 위 끝(머리줄 아래 기준, u) */
  top: number
  testId: string
  clearTestId: string
}

export function ContactField({
  value,
  onChange,
  placeholder,
  focused,
  disabled,
  onFocus,
  onBlur,
  top,
  testId,
  clearTestId,
  ...inputProps
}: ContactFieldProps) {
  const showClear = focused && value.length > 0 && !disabled
  const lineColor = focused && !disabled ? 'bg-[#666666]' : 'bg-[#cbcbcb]'
  return (
    <div className="absolute inset-x-0 h-105" style={{ top: u(top) }}>
      <input
        {...inputProps}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
        disabled={disabled}
        placeholder={placeholder}
        aria-label={placeholder}
        data-testid={testId}
        // 오른쪽 끝은 ⓧ(x 649.5) 앞에서 멈춘다: 칸 x 31.5..640
        className="absolute top-40.25 right-50 left-1.5 h-40 fs-30.25 leading-40 text-ink caret-[#146bc1] outline-none placeholder:text-[#8a8a8a] disabled:bg-transparent disabled:text-[#c3c3c3]"
      />
      {showClear && (
        <PressFade aria-label="지우기" data-testid={clearTestId} className="absolute top-41 left-619.5 size-34">
          <ClearIcon className="block size-34" />
        </PressFade>
      )}
      <span aria-hidden className={`absolute inset-x-0 bottom-0 h-2 ${lineColor}`} />
    </div>
  )
}
