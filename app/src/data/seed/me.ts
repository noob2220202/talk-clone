/**
 * [담당: data] 나. friends.jpg 상단바(민트색 기본 프로필 + 이름), friend-add-qr.jpg 의 QR 카드(이름 + 아이디),
 * 스크린샷 3 #32 설정 화면의 내 정보 줄(전화번호)·카카오계정 줄(이메일).
 * 여러 화면(친구 탭·친구 추가·검색·설정)이 함께 보이는 공통 약속("나" = 홍길동)이라 data 가 맡는다.
 * 기준의 이름·아이디·전화번호·이메일은 쓰지 않는다. 이름은 홍길동, 아이디는 기준과 같은 7글자의 가짜,
 * 전화번호는 기준 화면의 꼴('+82 10-…')로 0 을 채운 가짜, 이메일은 예시용으로 남겨 둔 이름(example.com, RFC 2606)의 주소.
 */
import { tone } from '@/data/seed/avatars'
import { ME_ID, type Me } from '@/data/types'

export const ME: Me = {
  id: ME_ID,
  name: '홍길동',
  talkId: 'gildong',
  avatar: tone('mint'),
  phone: '+82 10-0000-0000',
  email: 'gildong.hong@example.com',
}
