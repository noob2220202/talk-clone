import { QRCodeSVG } from 'qrcode.react'

/*
 * 내 QR 코드. 기준 화면의 QR 은 개인정보라 자르지 않고, 더미 주소를 qrcode.react 로 새로 그린다.
 *
 * 잰 값(friend-add-qr.jpg):
 *   - 무늬 칸 270x270(흰 판 안쪽 여백 15), 모듈 색 #333333.
 *   - 찾기 무늬(모서리의 큰 사각) 폭 46 = 7모듈 → 모듈 약 6.6 → 한 변 41모듈 = QR 버전 6. minVersion 6 으로 맞춘다
 *     (내용이 길어 버전 6 에 안 들어가면 qrcode.react 가 알아서 더 큰 버전을 쓴다. 모듈이 작아질 뿐 칸 크기는 그대로).
 *   - 가운데에 말풍선(본체 48x37, 왼쪽 아래 꼬리 끝 343,902)을 그리고 그 둘레의 모듈을 비운다(excavate).
 * 단순화(미확인으로 남김): 기준의 찾기 무늬는 바깥 모서리가 둥글고(반지름 약 10), 비운 자리가 말풍선 모양을 따라간다.
 * 여기서는 qrcode.react 기본대로 각진 모듈·네모난 빈자리로 그린다(겹침 검사에서는 내용이 달라 가린 자리다).
 */
const QR_SIZE = 270

// 말풍선 그림: 60x58 칸(말풍선 + 둘레 여백 약 6). 칸 가운데가 QR 가운데(화면 360,879)에 온다.
// 본체 타원 가운데 (360,876) → 칸 (30,26). 꼬리 끝 (343.5,900.5) → 칸 (13.5,50.5).
const BUBBLE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 58">' +
  '<ellipse cx="30" cy="26" rx="24" ry="18.7" fill="#333333"/>' +
  '<path d="M17 38L13.5 50.5L26.5 43.5Z" fill="#333333"/>' +
  '</svg>'
const BUBBLE_SRC = `data:image/svg+xml,${encodeURIComponent(BUBBLE_SVG)}`

/*
 * QR 하나에 담을 수 있는 최대 바이트: 가장 큰 버전 40, 오류 정정 M, 바이트 방식에서 2331(데이터 2334 코드워드 × 8 비트에서
 * 방식 4비트·길이 16비트를 뺀 값. qrcode.react 의 용량 표로 셈). qrcode.react 는 이를 넘으면 그리는 도중 오류를 던져
 * 화면 전체가 오류 화면으로 바뀐다(검증에서 아이디를 3000자로 바꿔 확인). 숫자·영문 대문자만이면 더 많이 들어가지만
 * 가장 적게 들어가는 바이트 방식에 맞춘다.
 */
const QR_MAX_BYTES = 2331
const utf8 = new TextEncoder()
const fromUtf8 = new TextDecoder()

/** 내용이 아무리 길어도 화면은 떠야 하므로, 넘치는 뒷부분을 글자 경계에서 잘라 QR 에 담을 수 있게 한다 */
function fitToQr(value: string): string {
  const bytes = utf8.encode(value)
  if (bytes.length <= QR_MAX_BYTES) return value
  let end = QR_MAX_BYTES
  // 0b10xxxxxx 는 앞 글자에 이어지는 바이트다. 그 앞에서 자르면 글자가 반쪽 나므로 글자 첫 바이트까지 물러난다
  while ((bytes[end] & 0xc0) === 0x80) end--
  return fromUtf8.decode(bytes.subarray(0, end))
}

export function MyQrCode({ value, className }: { value: string; className?: string }) {
  return (
    <QRCodeSVG
      value={fitToQr(value)}
      // size 는 아래 imageSettings 의 단위를 정할 뿐이다. 실제 크기는 className(size-270)이 정한다.
      size={QR_SIZE}
      minVersion={6}
      level="M"
      fgColor="#333333"
      bgColor="#ffffff"
      imageSettings={{ src: BUBBLE_SRC, width: 60, height: 58, excavate: true }}
      title="내 QR 코드"
      className={className}
    />
  )
}
