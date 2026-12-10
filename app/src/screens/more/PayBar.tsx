import { Pressable } from '@/components/ui/Pressable'
import { formatWon, PAY_BALANCE } from '@/screens/more/content'
import { BarcodeIcon } from '@/screens/more/icons'

/*
 * pay 띠: 노란 둥근 띠 안에 왼쪽 "pay 로고 + 잔액", 오른쪽 "송금 | 투자 | [바코드] 결제".
 * 잰 값(more-top-page1.jpg, 띠 30,262,660,101 — docs/spec/more.md 1.3절):
 *   - 위아래 가장자리 줄의 칠해진 비율로 보면 띠는 약 261.7..362.8 이다(기기 54dp ≈ 101.25u). 그래서 높이 101.
 *     글자·로고는 잰 대로 y 312 를 가운데로 두려고 아래 여백 1 을 둔다(위 100 의 가운데)
 *   - 바탕 #fde500(accent), 모서리 22, 테두리·그림자 없음
 *   - 로고 60,298,81,30 (자산, 노랑 바탕 포함). 잔액 "0원" 잉크 150..187, 27 굵게, 줄 가운데 312.5
 *   - 송금·투자·결제: 25 중간 굵기, 줄 가운데 312. 구분선 1 x 24, #e3ca00, x 458·551
 *   - 가로 간격(잉크 기준): 송금 끝 433 → 구분선 458 → 투자 483, 투자 끝 527 → 구분선 551 → 바코드 575, 바코드 끝 600 → 결제 612
 *   - 결제 잉크 오른쪽 끝 653 → 띠 오른쪽 끝 689 까지 36
 * 오른쪽 무리는 오른쪽 끝에 붙여 두고 왼쪽 무리가 남는 폭을 쓴다. 잔액이 길어지면(1,234,567원) 말줄임으로 자른다.
 * 누른 결과는 기준 자료에 없어 눌림 표시만 한다(docs/spec/more.md 9절). 잔액은 돈이라 편집 모드로도 바꾸지 않는다(0원 고정).
 * 스크린샷3 #27 에서 잉크 자리가 옛 기준과 같음을 다시 확인했다(로고 63..137, 0원 149..187, 송금 390..433, 투자 483..527, 바코드 575..600, 결제 612..654).
 */
type PayBarProps = {
  /** 가운데 메뉴 글자. 다 불러온 뒤에는 "투자", 불러오는 중(video1 t001)에는 "자산" */
  middleLabel?: string
  /** 바코드 아이콘을 아직 안 그린 모습(영상3 f2639·f2649: "결제" 글자는 제자리, 바코드 자리만 비어 있음) */
  hideBarcode?: boolean
}

export function PayBar({ middleLabel = '투자', hideBarcode = false }: PayBarProps) {
  return (
    <div className="flex h-101 items-center r-22 bg-accent pr-33 pb-1 pl-30 text-ink">
      <Pressable shape="rect" aria-label={`pay 잔액 ${formatWon(PAY_BALANCE)}`} className="block h-full min-w-0 flex-1">
        <span className="flex h-full items-center">
          {/* 로고는 글자보다 1 아래가 가운데다(잉크 301..325 → 가운데 313) */}
          <img src="/assets/more/pay-logo.png" alt="" draggable={false} className="mt-2 h-30 w-81 shrink-0" />
          <span className="mt-1 ml-8.5 truncate fs-27 leading-40 font-bold">{formatWon(PAY_BALANCE)}</span>
        </span>
      </Pressable>
      <PayMenu label="송금" />
      <Divider />
      <PayMenu label={middleLabel} />
      <Divider />
      <Pressable shape="rect" className="flex h-full shrink-0 items-center">
        <span className="flex items-center">
          <span className={hideBarcode ? 'invisible' : undefined}>
            <BarcodeIcon />
          </span>
          <span className="ml-10 fs-25 leading-40 font-medium">결제</span>
        </span>
      </Pressable>
    </div>
  )
}

function PayMenu({ label }: { label: string }) {
  return (
    <Pressable shape="rect" className="flex h-full shrink-0 items-center fs-25 leading-40 font-medium">
      {label}
    </Pressable>
  )
}

/** 메뉴 사이 세로 구분선(1 x 24, 잉크와의 간격 23~24) */
function Divider() {
  return <span aria-hidden="true" className="mx-23 h-24 w-1 shrink-0 bg-[#e3ca00]" />
}
