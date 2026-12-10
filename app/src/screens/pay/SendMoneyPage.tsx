import { useParams } from 'react-router'
/**
 * 송금 금액 입력(/pay/send/:friendId). 모양만 — 잔액·금액은 편집 모드로도 바꾸지 않는다(docs/HANDOFF.md 2절 10).
 * 담당: profile. 기준: video3 k029(f1133~1225).
 * 2026-12-10 주소만 먼저 깔아 둔 자리 — 담당이 이 파일을 채운다(내보내는 이름 SendMoneyPage 은 router.tsx 가 쓰므로 바꾸지 않는다).
 */
export function SendMoneyPage() {
  const { friendId } = useParams()
  return <div data-testid="placeholder-SendMoneyPage" data-param={friendId} className="h-full bg-surface" />
}
