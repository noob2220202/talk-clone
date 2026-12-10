import { messageOf } from '@/components/edit/guards'
import { toast } from '@/components/overlay/toast'

/**
 * 읽는 중인 여는 요청이 있는가. 저장소를 읽은 뒤 뜨는 시트는 그 틈(수 ms~수십 ms)에 또 누르면 두 장 겹친다
 * (verify-chats 가 방 시트에서, 품질 점검이 말풍선에서 재현: 빠르게 두 번 누르면 시트 2장). 시트가 뜬 뒤의 누름은
 * 시트의 어둠막이 받으므로, 막아야 하는 것은 읽는 동안뿐이다.
 * 한 번에 시트 하나만 여는 것이 맞으므로 시트 종류를 가리지 않고 하나의 표시로 막는다(방을 읽는 동안 말풍선을 눌러도 버린다).
 */
let loading = false

/**
 * load 로 저장소를 읽은 뒤 open 으로 시트를 연다. 읽는 동안 들어온 다른 여는 요청은 버린다.
 * load 가 undefined 를 내면(그 사이 지워짐) missingMessage 알림만, 실패하면 failMessage(또는 오류 문구) 알림을 띄운다.
 * 돌려주는 Promise 는 열기(또는 알림)가 끝나면 풀린다 — 화면은 기다리지 않아도 되고, 시험이 기다린다.
 */
export function openAfterLoad<T>(load: () => Promise<T | undefined>, open: (loaded: T) => void, messages: { missing: string; fail: string }): Promise<void> {
  if (loading) return Promise.resolve()
  loading = true
  return load()
    .then(
      (loaded) => {
        if (loaded === undefined) toast(messages.missing)
        else open(loaded)
      },
      (e: unknown) => {
        toast(messageOf(e, messages.fail))
      },
    )
    .finally(() => {
      loading = false
    })
}
