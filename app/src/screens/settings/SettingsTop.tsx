import { Editable } from '@/components/edit/Editable'
import { openMyProfileSheet } from '@/components/edit/editMenuActions'
import { Avatar } from '@/components/ui/Avatar'
import type { Me } from '@/data/types'
import { BandChevron, PencilBadge } from './SettingsParts'
import type { SettingsAccount } from './account'
import { openAccountSheet } from './settingsSheet'

/*
 * 설정 목록 위의 두 덩이(스크린샷 3 #32). 좌표 주석의 y 는 기준 화면 값이고, 코드의 top 은 목록 맨 위(화면 y 160 = 상단바 아래)에서 잰 값이다.
 *
 * 내 정보 줄(화면 160..311, 높이 151)
 *   - 사진: 잉크 x 30.3..138.6, y 171.5..279.9 → 크기 108.5, 왼쪽 30, 위 11.5.
 *   - 연필 표: 흰 원 x 93..143, y 233.5..283(SettingsParts.PencilBadge).
 *   - 이름: 29, 보통 굵기, #191919, 잉크 x 164, 줄 가운데 y 214.5. 전화번호: 20, #767676, 잉크 x 164, 줄 가운데 y 250.
 *     전화번호는 데이터의 나(account.ts). 빈 글이면 글자만 비우고 줄 높이(28)는 둔다 — 편집 모드에서 그 자리를 눌러 채울 수 있게.
 *   - "관리": 테 x 602..689 × 201..256(88 x 56), 테 굵기 2 #dbdbdb, 끝이 둥긂. 글자 21.75 가운데(잉크 627..663, 줄 가운데 229.3).
 * 카카오멤버십 띠(화면 311..416): x 30..689, 높이 105, #f7f7f7, 모서리 22.
 *   - "카멤" 표는 그림(노란 바탕 + 테 + 글자 모양이 글꼴이 아님) → #32 의 (58,338, 72x50)을 잘라 온 자산.
 *   - "카카오멤버십": 27 굵게, 잉크 x 145.. , 줄 가운데 y 364.
 *   - "최대 6% 적립 받기": 23, "6% 적립"만 굵게, 잉크 오른쪽 끝 623, 줄 가운데 364. ">" 는 #888888(SettingsParts.BandChevron).
 */

export function MyInfoRow({ me, account }: { me: Me; account: SettingsAccount }) {
  return (
    <div className="relative h-151" data-testid="settings-my-info">
      <Editable onEdit={() => openMyProfileSheet(me)} label="내 프로필">
        <span className="absolute top-11.5 left-30 flex">
          <Avatar spec={me.avatar} size={108.5} testId="settings-my-avatar" />
        </span>
      </Editable>
      <PencilBadge className="pointer-events-none absolute top-73.5 left-93" />
      <Editable onEdit={() => openMyProfileSheet(me)} label="내 프로필">
        <p
          // 글자 상자 왼쪽 162.5 = 잉크 164 에서 한글·"+" 의 왼쪽 여백(약 1.5)을 뺀 값. 오른쪽은 "관리" 테 앞에서 끊는다
          className="absolute top-34.5 right-130 left-162.5 truncate fs-29 leading-40 text-ink"
          data-testid="settings-my-name"
        >
          {me.name}
        </p>
      </Editable>
      <Editable onEdit={() => openAccountSheet(account)} label="내 계정">
        <p
          className="absolute top-76 right-130 left-162.5 h-28 truncate fs-20 leading-28 text-[#767676]"
          data-testid="settings-my-phone"
        >
          {account.phone}
        </p>
      </Editable>
      <button
        type="button"
        className="absolute top-41 left-602 h-56 w-88 rounded-full bw-2 border-[#dbdbdb] fs-21.75 leading-30 text-ink"
        data-testid="settings-manage"
      >
        관리
      </button>
    </div>
  )
}

export function MembershipBand() {
  return (
    <div className="relative mx-30 h-105 r-22 bg-[#f7f7f7]" data-testid="settings-membership">
      <img src="/assets/settings/membership-chip.png" alt="" className="absolute top-27 left-28 h-50 w-72" draggable={false} />
      <p className="absolute top-33 left-113.5 fs-27 leading-40 font-bold text-ink">카카오멤버십</p>
      <p className="absolute top-33 right-65.5 fs-23 leading-40 whitespace-nowrap text-ink">
        최대 <b className="font-bold">6% 적립</b> 받기
      </p>
      <BandChevron className="absolute top-29 left-613 h-48 w-24" />
    </div>
  )
}
