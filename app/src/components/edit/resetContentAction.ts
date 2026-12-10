import { messageOf } from '@/components/edit/guards'
import { toast } from '@/components/overlay/toast'
import { resetContent } from '@/data/edit'

/**
 * 화면 내용 시트의 "기본값으로" 단추(시트 actions 하나). 저장소 content 표에서 key 의 바꾼 값을 지워 화면 내용(content.ts)의 기본값으로 되돌린다.
 * 단추는 시트가 닫힌 뒤에 불리므로 결과를 알림으로 알린다. 모든 시트가 이 함수를 써서 같은 단추가 시트마다 같게 반응한다
 * (예전에는 다섯 묶음이 실패 알림만 하는 복사본, 탭 배지 시트만 성공 알림까지 해서 서로 달랐다 — 품질 점검 8).
 * 성공도 알리는 까닭: 모든 검색어의 고정 결과·탭 배지처럼 지금 화면에 보이지 않는 것도 되돌리기 때문.
 */
export function resetContentAction(key: string, label = '기본값으로'): { label: string; onPress: () => void } {
  return {
    label,
    onPress: () => {
      resetContent(key).then(
        () => toast('기본값으로 되돌렸습니다'),
        (e: unknown) => toast(messageOf(e, '기본값으로 되돌리지 못했습니다')),
      )
    },
  }
}
