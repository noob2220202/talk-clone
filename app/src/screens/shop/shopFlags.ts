import { getFlag } from '@/app/flags'

/*
 * 쇼핑 탭의 검수용 플래그 두 개(docs/spec/shop.md 3절 "만드는 사람에게").
 * 실제 앱(플래그 없음)은 늘 바로 내용을 보여 주고, 토스트는 영상의 때에 띄운다.
 */

/**
 * 화면을 그리는 단계.
 *   spinner: 하단 탭을 누른 직후(video1 t127). 제목만 있는 상단바 + 도는 원
 *   blank:   상단바 아이콘·칩 줄은 있고 본문은 흰 빈칸(t129 포미위크, t135 홈)
 *   ready:   내용(기본값)
 * 영상에서는 spinner 1.1초 → blank 2.9초 → 내용 순서로 지나갔다. 진짜 서버가 없어 기다릴 것이 없으므로
 * 기본은 바로 ready 이고(COMMON 4.4), 앞의 두 단계는 플래그로만 볼 수 있다.
 */
export type ShopPhase = 'spinner' | 'blank' | 'ready'

export function readShopPhase(): ShopPhase {
  const value = getFlag<string>('shopPhase', 'ready')
  return value === 'spinner' || value === 'blank' ? value : 'ready'
}

/**
 * 토스트 "와이파이 환경이 아닌 경우…" 를 띄우는 방식.
 *   on:   계속 떠 있다(플래그 shopToast=true, t144 와 겹쳐 보기용)
 *   off:  띄우지 않는다(shopToast=false, 토스트가 없는 프레임과 겹쳐 보기용)
 *   auto: 영상의 동작(플래그 없음). useVideoDataToast 참고
 */
export type ShopToastMode = 'on' | 'off' | 'auto'

export function readShopToastMode(): ShopToastMode {
  // getFlag 는 기본값과 같은 타입의 값만 돌려준다. 기본값을 false 와 true 로 바꿔 두 번 물어서,
  // 둘이 같으면 플래그가 참/거짓으로 주어진 것이고, 다르면 주어지지 않은 것이다.
  const askedWithFalse = getFlag<boolean>('shopToast', false)
  const askedWithTrue = getFlag<boolean>('shopToast', true)
  if (askedWithFalse !== askedWithTrue) return 'auto'
  return askedWithFalse ? 'on' : 'off'
}
