import { useLiveQuery } from 'dexie-react-hooks'
import { useParams } from 'react-router'
import { useGoBack } from '@/app/navigation'
import { db } from '@/data/db'
import { u } from '@/lib/u'
import { maskName } from '@/screens/pay/maskName'
import { BackspaceIcon, CheckBadge, GrayDefaultAvatar, InfoIcon, PayBackIcon, PayLogo } from '@/screens/pay/payIcons'

/**
 * 송금 금액 입력(/pay/send/:friendId). 담당: profile. 기준: video3 k029(f1133~1225, 정지 f1179 — 스크린샷 없음, 영상이라 ±2u).
 * 내보내는 이름 SendMoneyPage 은 router.tsx 가 쓰므로 바꾸지 않는다.
 * 모양만(docs/HANDOFF.md 2절 10): 잔액은 0원 고정, 숫자판·+1만 등·확인은 눌러도 아무 일 없고 편집 모드로도 금액·잔액을 바꿀 수 없다.
 * 송금 완료 화면은 만들지 않는다. 열릴 때의 "•••"(f1133~1150, 읽는 중)는 기본으로 그리지 않는다.
 * 받는 사람: 친구 이름(데이터) + "님에게", 가린 이름은 maskName(같은 꼴의 더미). 모르는 친구 id 면 받는 사람 줄을 비운다.
 */

const CHIPS = ['+1만', '+5만', '+10만', '+50만']
/** 숫자판(50u 굵기 350 — 기준 진하기 0.34 에 맞춤): 줄 가운데(잉크 가운데 + 0.7) 1018.2 / 1131.2 / 1244.2 / 1357.2, 칸 가운데 x 135.5 / 360 / 584.5 */
const KEY_ROWS = [1018.2, 1131.2, 1244.2, 1357.2]
const KEY_COLS = [135.5, 360, 584.5]
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'back']
const KEY_W = 224.5
const KEY_H = 113

/** 화면 y → 내용 y(상태 표시줄 48 을 뺀다) */
function cy(y: number): number {
  return y - 48
}

export function SendMoneyPage() {
  const { friendId } = useParams()
  const goBack = useGoBack(friendId ? `/profile/${friendId}` : '/friends')
  // undefined = 읽는 중, null = 없는 친구
  const friend = useLiveQuery(async () => (friendId ? ((await db.friends.get(friendId)) ?? null) : null), [friendId])
  return (
    <div className="relative h-full overflow-hidden bg-white text-black" data-testid="pay-send-page" data-friend={friend ? 'found' : friend === null ? 'missing' : 'loading'}>
      {/* 내용 좌표의 0 = 상태 표시줄 아래(absolute 자식은 padding 을 무시하므로 top 으로 띄운다) */}
      <div className="absolute inset-x-0 bottom-0" style={{ top: 'var(--inset-top)' }}>
        <button type="button" aria-label="뒤로" onClick={goBack} data-testid="pay-back" className="absolute text-[#111111]" style={{ left: u(16), top: u(cy(70)) }}>
          <PayBackIcon />
        </button>
        <div className="absolute text-[#040a10]" style={{ left: u(310), top: u(cy(76)) }} aria-label="pay" role="img">
          <PayLogo />
        </div>
        <button type="button" aria-label="안내" className="absolute text-[#111111]" style={{ left: u(658), top: u(cy(73)) }}>
          <InfoIcon />
        </button>

        {friend && (
          <>
            <div className="absolute" style={{ left: u(324), top: u(cy(230)) }}>
              <GrayDefaultAvatar />
            </div>
            {/* 가린 이름(25u, f1179 잉크 y 318..341 · 우리 317..339, #6c6e6d) + 확인 표시, 둘을 묶어 가운데 맞춤 */}
            <div className="absolute inset-x-0 flex items-center justify-center" style={{ top: u(cy(314)), height: u(31) }}>
              <span className="fs-25 leading-31 text-[#707070]" data-testid="pay-masked-name">
                {maskName(friend.name)}
              </span>
              <span className="ml-10">
                <CheckBadge />
              </span>
            </div>
            {/* "<이름> 님에게": 46.5u 굵기 600, 줄 가운데 412.5 */}
            <p className="absolute inset-x-30 truncate text-center fs-46.5 leading-56 font-semibold text-[#0a0a0a]" style={{ top: u(cy(412.5) - 28) }} data-testid="pay-recipient">
              {friend.name} 님에게
            </p>
          </>
        )}
        {/* "얼마를 보낼까요?": 46.8u 굵기 450, 줄 가운데 482, #d8d8d8 / 잔액 줄: 27.3u 굵기 400 #bbbbbb, 줄 가운데 551.7 (굵기·색은 우리 캡처의 진하기를 기준과 맞춘 값) */}
        <p className="absolute inset-x-0 text-center fs-46.75 leading-56 font-[450] text-[#d8d8d8]" style={{ top: u(cy(482) - 28) }}>
          얼마를 보낼까요?
        </p>
        <p className="absolute inset-x-0 text-center fs-27.25 leading-36 text-[#bbbbbb]" style={{ top: u(cy(551.7) - 18) }} data-testid="pay-balance">
          잔액 0원 / 부족금액 자동충전
        </p>

        {/* +1만… 알약: f1179 y 900 에서 가장자리(밝기 절반 자리) 왼쪽 30.6 · 199.8 · 368.7 · 538.8, 오른쪽 180.9 · 349.8 · 520.0 · 690.5
            → x 30.5 + 169.33k, 폭 151(양옆 30.5 씩 같음). 세로 870.8..930.8(x 70 · 610). 바탕 #eceef0, 글 27u 굵기 400 #6a6e72 줄 가운데 901.8 */}
        {CHIPS.map((label, i) => (
          <button
            key={label}
            type="button"
            className="absolute flex h-60 items-center justify-center rounded-full bg-[#eceef0] fs-27 leading-36 text-[#6a6e72]"
            style={{ left: u(30.5 + i * 169.33), top: u(cy(870.75)), width: u(151) }}
          >
            <span className="relative top-1">{label}</span>
          </button>
        ))}

        {KEYS.map((key, i) => {
          const x = KEY_COLS[i % 3]
          const y = KEY_ROWS[Math.floor(i / 3)]
          return (
            <button
              key={key}
              type="button"
              aria-label={key === 'back' ? '지우기' : key}
              className="absolute flex items-center justify-center fs-50 leading-60 font-[350] text-black"
              style={{ left: u(x - KEY_W / 2), top: u(cy(y) - KEY_H / 2), width: u(KEY_W), height: u(KEY_H) }}
            >
              {key === 'back' ? (
                <span className="absolute text-[#1a1a1a]" style={{ left: u(560 - (x - KEY_W / 2)), top: u(1338 - (y - KEY_H / 2)) }}>
                  <BackspaceIcon />
                </span>
              ) : (
                key
              )}
            </button>
          )
        })}

        {/* 확인: x 30..690, y 1430..1543 알약, 바탕 #fffac5(노랑 23%), 글 32u 굵기 450 #aba574 줄 가운데 1486 — 금액이 0 이라 늘 흐린 꼴 */}
        <button
          type="button"
          disabled
          className="absolute flex items-center justify-center rounded-full bg-[#fffac5] fs-32 leading-40 font-[450] text-[#aba574]"
          style={{ left: u(30), top: u(cy(1430)), width: u(660), height: u(114) }}
          data-testid="pay-confirm"
        >
          <span className="relative -top-1">확인</span>
        </button>
      </div>
    </div>
  )
}
