import { useState } from 'react'
import { messageOf } from '@/components/edit/guards'
import { pickImage } from '@/components/edit/pickFile'
import { toast } from '@/components/overlay/toast'
import { putImage } from '@/data/edit'

/** 고르기 단추를 누르면 사진을 골라 저장소에 넣고 참조를 돌려준다. 실패하면 알림 */
export function useImagePicker(onPicked: (ref: string) => void) {
  const [busy, setBusy] = useState(false)
  const choose = async () => {
    // 고르는 창은 누름(사용자 동작) 안에서 바로 열어야 한다(브라우저가 막지 않게) → 먼저 부른다
    const blob = await pickImage()
    if (!blob) return
    setBusy(true)
    try {
      onPicked(await putImage(blob))
    } catch (e) {
      toast(messageOf(e, '사진을 넣지 못했습니다'))
    } finally {
      setBusy(false)
    }
  }
  return { busy, choose }
}
