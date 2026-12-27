/*
 * 파일 고르기와 내려받기(편집 부품용).
 *
 * pickImage(): 앨범에서 사진 하나(docs/EDITING.md 1절 "사진"). 숨은 <input type="file" accept="image/*"> 를 잠깐 붙여 누른다.
 *   - capture 속성을 두지 않는다: 두면 휴대폰이 앨범 대신 카메라를 바로 연다.
 *   - 고르면 File(= Blob), 취소하면 null. 취소는 input 의 'cancel' 이벤트로 안다(Chrome 113 부터,
 *     https://developer.mozilla.org/docs/Web/API/HTMLInputElement/cancel_event). 그 이벤트가 없는 환경을 위한 대비책으로,
 *     고르는 창이 닫혀 창이 다시 포커스를 받은 뒤 잠시 기다려도 고른 것이 없으면 취소로 본다.
 *   - APK(Capacitor 웹뷰)에서 이 input 이 앨범을 여는지는 확인하지 못했다(docs/EDITING.md 8절, 미확인).
 * downloadBlob(): Blob 을 파일로 내려받게 한다(백업 내보내기). 웹뷰에서의 동작은 미확인.
 */

/** 대비책: 창이 다시 포커스를 받은 뒤 이만큼(ms) 기다려도 change 가 없으면 취소로 본다 */
const CANCEL_FALLBACK_MS = 1500

/** accept 에 맞는 파일 하나를 고르게 한다. 취소하면 null */
export function pickFile(accept: string): Promise<File | null> {
  return pickFiles(accept, false).then((files) => files?.[0] ?? null)
}

/** 여러 개 고르기(multiple). 취소하면 null */
export function pickFiles(accept: string, multiple = true): Promise<File[] | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = accept
    input.multiple = multiple
    // 화면에 보이지 않게(display: none). 그래도 click() 으로 고르는 창은 열린다
    input.hidden = true
    // 검수 도구(playwright)가 찾을 수 있게
    input.dataset.testid = 'edit-file-input'

    let done = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const finish = (file: File[] | null) => {
      if (done) return
      done = true
      clearTimeout(timer)
      window.removeEventListener('focus', onFocus)
      input.remove()
      resolve(file)
    }
    const onFocus = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (!input.files?.length) finish(null)
      }, CANCEL_FALLBACK_MS)
    }

    input.addEventListener('change', () => finish(input.files?.length ? Array.from(input.files) : null))
    input.addEventListener('cancel', () => finish(null))
    window.addEventListener('focus', onFocus)
    // 문서에 붙여 둔다: 붙지 않은 input 은 브라우저에 따라 고르는 창이 열리지 않거나 검수 도구가 다루지 못한다.
    // .app-frame 밖(body 끝)이라 화면 배치에는 영향이 없다
    document.body.append(input)
    input.click()
  })
}

/** 앨범에서 사진 하나. 고르면 Blob, 취소하면 null */
export function pickImage(): Promise<Blob | null> {
  return pickFile('image/*')
}

/** 앨범에서 사진 여러 장(사진 묶어보내기). 취소하면 null */
export function pickImages(): Promise<File[] | null> {
  return pickFiles('image/*')
}

/** Blob 을 파일로 내려받게 한다 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.hidden = true
  document.body.append(a)
  a.click()
  a.remove()
  // 바로 걷으면 일부 브라우저에서 내려받기가 시작되기 전에 주소가 사라진다 → 넉넉히 뒤에 걷는다
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
