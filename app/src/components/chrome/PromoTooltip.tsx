import { usePromoTooltip } from '@/components/chrome/promoTooltipStore'

/*
 * 하단 탭 위의 안내 말풍선(광고, 기준 문구 "겨울맞이 더블 할인!"). 쇼핑 탭을 가리킨다. 스크린샷 9장에는 없고 영상에만 있다.
 * 문구는 화면 내용(content.ts 의 PROMO_TOOLTIP)이라 TabLayout 이 넘겨 준다.
 *
 * 잰 값(video1 t072·t101, 영상이라 ±2u):
 *   - 알약: x 354.5..648.5(폭 294), y 1396..1456.5(높이 60.5), 양끝 완전히 둥금, 색 #434343.
 *   - 꼬리: 알약 아래 가운데(x 501 ≈ 쇼핑 탭 가운데 500.4)에서 아래로 8.5, 밑변 19 → 끝 y 1465(하단 탭 윗변 1467 바로 위).
 *   - 왼쪽 그림: 파란 톱니 원(꽃잎 8개, 색 #06bbf6) 안에 흰 "%", 상자 x 376..409, y 1410..1442.
 *   - 글자: 흰색 21.5u 중간 굵기(500), 잉크 시작 x 419, 줄 가운데 y 1426.7. 잉크 끝 591 → × 왼쪽 609 까지 18.
 *   - 닫기 ×: 회색(#aaaaaa) 15x15, 가운데 (616.5, 1425.5), 선 2.4. 오른쪽 끝(648.5)에서 × 가운데까지 32.
 * 문구가 바뀌어도 깨지지 않게: 알약은 기준 폭 294 를 최소로 하고 문구가 길면 오른쪽으로 늘어나며,
 *   화면 오른쪽 끝(폭 365.5)에서 멈춘 뒤 문구 끝을 말줄임한다(그 모습은 기준에 없다). × 는 늘 오른쪽 끝에서 32 자리, 꼬리는 x 501 그대로.
 *   글자 칸 오른쪽에 56 을 비워 둔다(× 자리 + 사이). 기준 문구는 우리 글꼴로 글자 칸이 약 174 라 알약이 최소 폭 294 그대로다
 *   (캡처: 알약 355..648, 글자 잉크 418..591, × 609..623).
 * 언제: 앱을 켠 뒤 모든 탭 화면에 떠 있다(TabLayout). × 를 눌렀을 때의 모습은 영상에 없다. 닫기 단추이므로 누르면 닫히게 했다(미확인).
 * 앱을 연 직후 불러오는 중(video1 t001)에는 말풍선은 떠 있는데 왼쪽 그림만 아직 없고 글자는 그림이 있을 때(t002)와 같은 자리다
 *   → iconPending 이면 그림 자리는 남기고 그림만 숨긴다(TabLayout 이 플래그 moreLoading 일 때 켠다).
 */
export function PromoTooltip({ text, iconPending = false }: { text: string; iconPending?: boolean }) {
  const dismiss = usePromoTooltip((s) => s.dismiss)
  return (
    <div
      role="status"
      data-testid="promo-tooltip"
      className="absolute bottom-full left-354.5 mb-10.5 flex h-60.5 max-w-365.5 min-w-294 items-center r-30.25 bg-tooltip pr-56"
    >
      <PromoBadgeIcon hidden={iconPending} />
      <span className="ml-8.5 min-w-0 truncate fs-21.5 leading-32 font-medium text-white">{text}</span>
      <button type="button" aria-label="안내 닫기" onClick={dismiss} className="absolute top-8.25 right-10 flex size-44 items-center justify-center">
        <svg viewBox="609 1418 15 15" className="size-15" fill="none" stroke="#aaaaaa" strokeWidth={2.4} strokeLinecap="round" aria-hidden="true">
          <path d="M609.5 1418.5 L623.5 1432.5 M623.5 1418.5 L609.5 1432.5" />
        </svg>
      </button>
      {/* 꼬리: 알약 바닥에서 아래로 8.5, 끝이 조금 둥근 삼각형 */}
      <svg viewBox="0 0 19 9" className="absolute top-full left-137 h-9 w-19" aria-hidden="true">
        <path d="M0 0 H19 L10.3 8.2 Q9.5 8.9 8.7 8.2 Z" className="fill-tooltip" />
      </svg>
    </div>
  )
}

/** 파란 톱니 원 + 흰 "%" (video1 t101 x 376..409, y 1410..1442). 꽃잎 모양은 반지름 15.5 ± 1.2 의 8겹 물결로 만든다 */
const BADGE_PATH = (() => {
  const pts: string[] = []
  for (let i = 0; i < 96; i++) {
    const t = (2 * Math.PI * i) / 96
    const r = 15.3 + 1.2 * Math.cos(8 * t)
    pts.push(`${(392.5 + r * Math.cos(t)).toFixed(2)} ${(1426 + r * Math.sin(t)).toFixed(2)}`)
  }
  return `M${pts.join(' L')} Z`
})()

function PromoBadgeIcon({ hidden }: { hidden: boolean }) {
  return (
    <svg viewBox="376 1410 33 32" className={`ml-21.5 h-32 w-33 shrink-0 ${hidden ? 'invisible' : ''}`} aria-hidden="true">
      <path d={BADGE_PATH} fill="#06bbf6" />
      <path d="M386 1432 L399 1419.5" stroke="#ffffff" strokeWidth={3.4} strokeLinecap="round" />
      <circle cx={387} cy={1421.5} r={2.3} fill="#ffffff" />
      <circle cx={398} cy={1430} r={2.3} fill="#ffffff" />
    </svg>
  )
}
