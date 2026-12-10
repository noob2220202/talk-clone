/**
 * [담당: data] 나. friends.jpg 상단바(민트색 기본 프로필 + 이름), friend-add-qr.jpg 의 QR 카드(이름 + 아이디).
 * 여러 화면(친구 탭·친구 추가·검색)이 함께 보이는 공통 약속("나" = 홍길동)이라 data 가 맡는다.
 * 기준의 이름·아이디는 쓰지 않는다. 이름은 홍길동, 아이디는 기준과 같은 7글자의 가짜.
 */
import { tone } from '@/data/seed/avatars'
import { ME_ID, type Me } from '@/data/types'

export const ME: Me = {
  id: ME_ID,
  name: '홍길동',
  talkId: 'gildong',
  avatar: tone('mint'),
}
