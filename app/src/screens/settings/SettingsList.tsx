import { Fragment } from 'react'
import { useNavigateOnce } from '@/app/navigation'
import { Pressable } from '@/components/ui/Pressable'
import { Editable } from '@/components/edit/Editable'
import { NewBadge } from './SettingsParts'
import type { SettingsAccount } from './account'
import type { SettingsBadges, SettingsContent } from './content'
import { openAccountSheet, openSettingsSheet } from './settingsSheet'
import { SettingsIcon, type SettingsIconName } from './settingsIcons'

/*
 * 설정 목록 두 묶음(스크린샷 3 #32 맨 위·#33 맨 아래, 두 장 사이 스크롤 1231).
 * - 묶음 사이 가는 줄: 1 #e0e0e0 화면 폭 전체(#32 y 454, #33 y 1053). 묶음 위아래 여백 30.
 * - 줄 사이: 1 #efefef, x 30..689(#32 y 627·733·…, 106 마다).
 * - 보통 줄 높이 105: 아이콘 칸 위 29(가운데 53), 이름 한글 잉크 위 41·아래 65.5. 두 줄짜리(카카오계정·언어·앱 관리) 142:
 *   아이콘 칸 위 25.25, 이름 한글 잉크 위 37, 작은 글자 줄 가운데 97.9.
 * - 이름: 29.25 보통 굵기 #191919, 잉크 x 90(상자 89). 작은 글자: 23 #767676, 잉크 x 89.
 * - 카카오계정 아래 이메일은 데이터의 나(account.ts), 앱 관리 아래 판 번호는 화면 내용(content.ts). 빈 글이면 글자만 비우고
 *   두 줄짜리 줄 모양(높이 142, 작은 글자 줄 높이 32)은 그대로 둔다 — 빈 모습은 기준에 없어 지어내지 않는다.
 * - 개인/보안 · 친구 · 채팅은 누르면 하위 화면(영상 4 — 2026-12-15, screens/settings/sub). 나머지 줄은 열리는 화면이 기준에 없어 아무 일이 없다.
 */

type SubKind = 'email' | 'language' | 'version'

type Row = {
  key: string
  label: string
  icon: SettingsIconName
  /** 두 줄짜리 줄의 아래 작은 글자 */
  sub?: SubKind
  /** 이름 뒤 빨간 N(편집 모드에서 끌 수 있다) */
  badge?: keyof SettingsBadges
  /** 누르면 갈 하위 화면(영상 4 에 열린 장면이 있는 줄만) */
  to?: string
}

const SECTION_MAIN: Row[] = [
  { key: 'account', label: '카카오계정', icon: 'account', sub: 'email' },
  { key: 'family', label: '패밀리계정', icon: 'family' },
  { key: 'privacy', label: '개인/보안', icon: 'lock', to: '/settings/privacy' },
  { key: 'friends', label: '친구', icon: 'person', to: '/settings/friends' },
  { key: 'notification', label: '알림', icon: 'bell' },
  { key: 'chat', label: '채팅', icon: 'chat', to: '/settings/chat' },
  { key: 'backup', label: '백업', icon: 'backup', badge: 'backup' },
  { key: 'storage', label: '데이터 및 저장공간', icon: 'data' },
  { key: 'display', label: '화면', icon: 'display' },
  { key: 'theme', label: '테마', icon: 'theme' },
  { key: 'emoticon', label: '이모티콘', icon: 'emoticon' },
  { key: 'call', label: '통화', icon: 'call', badge: 'call' },
  { key: 'language', label: '언어', icon: 'globe', sub: 'language' },
  { key: 'kanana', label: '카나나', icon: 'kanana', badge: 'kanana' },
  { key: 'lab', label: '실험실', icon: 'lab' },
  { key: 'etc', label: '기타', icon: 'etc', badge: 'etc' },
]

const SECTION_INFO: Row[] = [
  { key: 'notice', label: '공지사항', icon: 'notice', badge: 'notice' },
  { key: 'guide', label: '카톡 안녕가이드', icon: 'guide' },
  { key: 'help', label: '고객센터/운영정책', icon: 'help' },
  { key: 'app', label: '앱 관리', icon: 'info', sub: 'version' },
]

type RowData = { content: SettingsContent; account: SettingsAccount }

/** 두 줄짜리 줄의 작은 글자: 줄 높이 32, 위 82 → 줄 가운데 98(잰 값 97.9). 높이를 적어 두어 글이 비어도 누를 자리가 남는다 */
const SUB_CLASS = 'absolute top-82 right-30 left-89 h-32 truncate fs-23 leading-32 text-[#767676]'

/** 고칠 수 있는 작은 글자: 이메일은 내 계정 시트, 판 번호는 설정 화면 시트 */
function EditableSub({ kind, rowKey, data }: { kind: 'email' | 'version'; rowKey: string; data: RowData }) {
  const open = kind === 'email' ? () => openAccountSheet(data.account) : () => openSettingsSheet(data.content)
  return (
    <Editable onEdit={open} label={kind === 'email' ? '내 계정' : '설정 화면'}>
      <p className={SUB_CLASS} data-testid={`settings-sub-${rowKey}`}>
        {kind === 'email' ? data.account.email : data.content.version}
      </p>
    </Editable>
  )
}

function SettingsRow({ row, data }: { row: Row; data: RowData }) {
  const { content } = data
  const twoLine = row.sub !== undefined
  const showBadge = row.badge !== undefined && content.badges[row.badge]
  const go = useNavigateOnce()
  return (
    <div className={`relative ${twoLine ? 'h-142' : 'h-105'}`} data-testid={`settings-row-${row.key}`}>
      {row.to && (
        <Pressable shape="rect" className="absolute inset-0" onClick={() => go(row.to!)}>
          <span className="sr-only">{row.label}</span>
        </Pressable>
      )}
      <SettingsIcon name={row.icon} className={`pointer-events-none absolute left-27 size-48 text-ink ${twoLine ? 'top-25.25' : 'top-29'}`} />
      <div className={`pointer-events-none absolute left-89 flex h-40 items-center ${twoLine ? 'top-29.25' : 'top-33.25'}`}>
        <span className="fs-29.25 leading-40 whitespace-nowrap text-ink">{row.label}</span>
        {showBadge && (
          <Editable onEdit={() => openSettingsSheet(content)} label="설정 화면">
            {/* 이름 글자 상자 끝에서 8.5: N 원의 왼쪽 끝이 #32 백업(글자 잉크 끝 137 → N 151)·#33 통화(140 → 151)·카나나·기타·공지사항과
                1 안으로 맞는다(우리 글꼴의 글자 상자는 잉크 끝보다 약 4.5 오른쪽에서 끝난다) */}
            <span className="pointer-events-auto ml-8.5 flex">
              <NewBadge testId={`settings-new-${row.key}`} />
            </span>
          </Editable>
        )}
      </div>
      {/* 언어 줄의 "시스템 기본 언어"는 앱이 보여 주는 글자(#33 y 563 줄) */}
      {row.sub === 'language' && <p className={SUB_CLASS}>시스템 기본 언어</p>}
      {(row.sub === 'email' || row.sub === 'version') && <EditableSub kind={row.sub} rowKey={row.key} data={data} />}
    </div>
  )
}

function Section({ rows, data, className }: { rows: Row[]; data: RowData; className: string }) {
  return (
    <div className={className}>
      {rows.map((row, i) => (
        <Fragment key={row.key}>
          {i > 0 && <div className="mx-30 h-1 bg-[#efefef]" />}
          <SettingsRow row={row} data={data} />
        </Fragment>
      ))}
    </div>
  )
}

export function SettingsList({ content, account }: RowData) {
  const data = { content, account }
  return (
    <div data-testid="settings-list">
      <div className="h-1 bg-[#e0e0e0]" />
      <Section rows={SECTION_MAIN} data={data} className="py-30" />
      <div className="h-1 bg-[#e0e0e0]" />
      {/* 맨 아래 여백(28 + 제스처 바)은 스크롤 칸이 준다(SettingsPage) */}
      <Section rows={SECTION_INFO} data={data} className="pt-30" />
    </div>
  )
}
