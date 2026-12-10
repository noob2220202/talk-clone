import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { SLOT_COLOR } from '@/screens/more/ImageSlot'
import { type WalletCard, WALLET_CARDS, WALLET_NOTICE } from '@/screens/more/walletCards'
import { IssuePlusIcon, MegaphoneIcon, NoticeChevronIcon, WalletCardIcon } from '@/screens/more/walletIcons'

/*
 * 지갑 칩(/more?tab=wallet). 기준: 영상3 f2966(k071, 스크린샷 없음 → ±2). 명세: docs/spec/more.md 3절.
 * 증명서·쿠폰 묶음이라 모양만 두고 편집 모드로도 바꾸지 않는다. 누른 결과는 자료에 없어 눌림 표시만 한다.
 *
 * 세로(본문 시작 251):
 *   공지 줄 263..350(높이 87, 모서리 19, #f5f5f5) → "내 카드" 줄 380..440("+ 발급" 알약 559..690, 높이 60)
 *   → 카드 윗변 462.5 + 150·순서(6장, x 30..690, 모서리 22). 마지막 카드는 하단 탭 위(1467)까지 보인다.
 *   카드마다 둘레에 옅은 그림자, 하단 탭 바로 위 23(1444..1467)은 흰색으로 옅어진다(x 12·40 에서 잼).
 *
 * 그림자(검수 2026-12-11 에 다시 잼): 카드 왼쪽 바깥(x 6..28)의 어두운 정도가 세로로 150 마다 두 단계로 바뀐다
 *   — 한 장 너비(첫 카드만 있는 506..566: x20 #fa·x26 #f7), 두 장(650..728: #f5·#f0), 세 장(806..854: #f0·#e9).
 *   그래서 카드마다 같은 그림자를 두고, 가려진 카드의 높이를 그 계단이 바뀌는 자리로 맞췄다.
 *   둥근 모서리 카드 6장의 box-shadow 를 수치로 그려 f2966 의 x 6·10·14·17·20·23·26·28, y 470..1440 과 맞춘 값
 *   (compare/_tmp/v3-more/fix1/shadowfit.mjs): 흐림 28 · 검정 8% · 어긋남 0 · 가려진 카드 높이 400 → 차이 평균 1.0 단계
 *   (전: 흐림 20 · 높이 330 → 4.5 단계). 높이 390~410, 흐림 28~30 도 1.1 안쪽이라 ±10·±2 로 본다.
 */
const PITCH = 150
const LAST_VISIBLE = 1467 - 1212.5
/** 가려지는 카드의 높이 — 다음 카드 아래로 들어가 그림은 안 보이고, 그림자가 겹치는 계단으로만 드러난다(위 설명, ±10) */
const HIDDEN_CARD_H = 400
const CARD_SHADOW = `0 0 ${u(28)} rgba(0, 0, 0, 0.08)`

export function WalletView() {
  return (
    <div data-testid="more-wallet" className="relative bg-white">
      <NoticeBar />
      <div className="mt-30 flex items-start justify-between pr-30 pl-39">
        {/* 잉크 41..135 × 393..421, 줄 가운데 409.5 → 줄 상자 위 387.5 */}
        <h2 className="mt-7.5 fs-33 leading-44 font-medium text-ink">내 카드</h2>
        <Pressable shape="rect" aria-label="발급" className="flex h-60 w-132 items-center justify-center r-30 bw-1 border-[#e5e5e5] bg-white text-ink">
          {/* 더하기 가운데 408.75, 글자 줄 가운데 408.1 → 알약 가운데(409.5)보다 1.5 위 */}
          <span className="flex items-center gap-11 pb-3">
            <IssuePlusIcon />
            <span className="fs-25.5 leading-36">발급</span>
          </span>
        </Pressable>
      </div>
      <ul className="relative mx-30 mt-22.5" style={{ height: u(PITCH * (WALLET_CARDS.length - 1) + LAST_VISIBLE) }}>
        {WALLET_CARDS.map((card, i) => (
          <li key={card.key} className="absolute inset-x-0" style={{ top: u(PITCH * i) }}>
            <WalletCardView card={card} last={i === WALLET_CARDS.length - 1} />
          </li>
        ))}
      </ul>
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-23 bg-linear-to-b from-white/0 to-white" />
    </div>
  )
}

/** 공지 줄: 확성기(64,291) · 글 25.5 보통 굵기(잉크 시작 110, 줄 가운데 304.1) · 꺾쇠(633..643 × 296..315) */
function NoticeBar() {
  return (
    // 단추(button)는 block 이어도 폭이 내용만큼이라, 감싼 상자에 여백을 두고 단추를 w-full 로 편다
    <div className="mt-12 px-30">
      <Pressable shape="rect" aria-label={WALLET_NOTICE} className="block h-87 w-full r-19 bg-[#f5f5f5] text-left">
        <span className="flex h-full items-start pr-46 pl-34 text-ink">
          <span className="mt-28">
            <MegaphoneIcon />
          </span>
          <span className="mt-23 ml-15.5 min-w-0 flex-1 truncate fs-25.5 leading-36">{WALLET_NOTICE}</span>
          <span className="mt-32">
            <NoticeChevronIcon />
          </span>
        </span>
      </Pressable>
    </div>
  )
}

/**
 * 카드 하나. 머리: 아이콘(카드 왼쪽 + 31~35) · 제목 29 중간 굵기(잉크 시작 +88.5, 줄 가운데 +51.75)
 *   · 빨간 점 8(인증서: 제목 잉크 끝 193 → 점 206.5..214.5, 가운데가 제목 줄 가운데보다 8.5 위)
 *   · 표 "2일 남음"(높이 38, 테두리 1 = 바탕 위 검정 8%: #eeedf5 → #dad9e1, 글 20.5 중간 굵기 #333333, 제목 잉크 끝에서 14)
 */
function WalletCardView({ card, last }: { card: WalletCard; last: boolean }) {
  return (
    <Pressable
      shape="rect"
      aria-label={card.title}
      className={`relative block w-full overflow-hidden text-left ${last ? 'rounded-t-22' : 'r-22'}`}
      style={{ height: u(last ? LAST_VISIBLE : HIDDEN_CARD_H), background: card.background, boxShadow: CARD_SHADOW }}
    >
      {/* Pressable 은 자식을 inline span 으로 감싼다 → 카드 크기의 상자를 하나 두고 그 안에서 자리를 잡는다 */}
      <span className="relative block size-full">
        {card.art.map((a, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={`absolute block ${a.round ? 'rounded-full' : ''}`}
            style={{ left: u(a.left), top: u(a.top), width: u(a.width), height: u(a.height), backgroundColor: SLOT_COLOR }}
          />
        ))}
        <WalletCardIcon kind={card.icon} />
        <span className="absolute top-31.75 left-87.5 flex items-center text-ink">
          <span className="fs-29 leading-40 font-medium whitespace-nowrap">{card.title}</span>
          {card.dot && <span role="img" aria-label="새 소식" className="mb-17 ml-12.5 size-8 rounded-full bg-badge" />}
          {card.tag && (
            <span className="ml-13 flex h-38 items-center r-8 bw-1 border-black/8 px-14 fs-20.5 leading-28 font-medium whitespace-nowrap text-[#333333]">
              {card.tag}
            </span>
          )}
        </span>
      </span>
    </Pressable>
  )
}
