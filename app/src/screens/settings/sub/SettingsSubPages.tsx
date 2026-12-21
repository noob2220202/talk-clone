import { useState } from 'react'
import { setLockCode, useLockSettings } from '@/app/lock/lockState'
import { useNavigateOnce } from '@/app/navigation'
import { MenuDialog } from '@/components/overlay/MenuDialog'
import { setContent, useContent } from '@/data/content'
import { now } from '@/lib/clock'
import { formatClock } from '@/lib/time'
import { RefreshIcon, SettingsSubPage, type SubSection } from './SettingsSubPage'

/*
 * 설정 → 친구 · 채팅 · 개인/보안(영상 4 — 2026-12-15 화면 녹화 11:47, 21~23초 · 14초 · 19초 프레임).
 * 글은 앱이 보여 주는 글이라 기준 그대로 옮겼다. 스위치의 처음 값도 기준 그대로(꺼진 것은 "그룹채팅방 참여 설정" 하나).
 * 채팅 화면은 기준이 "미디어" 묶음 다음 "말풍선" 머리까지만 보여 준다 → 미디어 묶음까지만 둔다(그 아래는 미확인).
 */

/** 친구 목록 새로고침을 누른 시각(화면 내용). 없으면 지금 시각을 보여 준다 */
const REFRESH_KEY = 'settings.friendsRefreshedAt'
const REFRESH_DEFAULT = { at: 0 }

/** "12월 15일 오전 7:36" */
function formatRefreshed(ts: number): string {
  const d = new Date(ts)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${formatClock(ts)}`
}

export function FriendsSettingsPage() {
  const refreshed = useContent<{ at: number }>(REFRESH_KEY, REFRESH_DEFAULT)
  const at = refreshed.at > 0 ? refreshed.at : now()
  const sections: SubSection[] = [
    {
      title: '친구 추가',
      rows: [
        {
          key: 'autoAdd',
          title: '자동 친구 추가',
          desc: '내 연락처에서 카카오톡을 사용하는 친구들을 자동으로\n친구목록에 추가합니다. 등록 가능한 친구가 최대 친구\n수를 초과할 경우에는 추가되지 않습니다.',
          toggle: true,
        },
        {
          key: 'refresh',
          title: '친구 목록 새로고침',
          desc: `내 연락처에 있는 친구를 친구목록에 즉시 추가합니다. 친구의\n프로필 등 변경된 정보를 업데이트합니다.\n최종 추가시간 ${formatRefreshed(at)}`,
          trailing: <RefreshIcon />,
          onPress: () => {
            setContent(REFRESH_KEY, { at: now() }).catch((e: unknown) => console.error(e))
          },
        },
      ],
    },
    {
      title: '친구 이름 표시',
      rows: [
        {
          key: 'contactName',
          title: '연락처 이름 가져오기',
          desc: '내 연락처에 저장되어 있는 이름으로 친구목록에 동일한\n이름으로 노출합니다.',
          toggle: true,
        },
        {
          key: 'nameSync',
          title: '친구 이름 동기화',
          desc: '연락처에서 가져온 친구 이름을 다른 기기나 카카오 게임\n등에서도 동일하게 보여줍니다.',
          toggle: true,
        },
      ],
    },
    {
      title: '친구 등록 관리',
      rows: [
        {
          key: 'phoneAdd',
          title: '전화번호로 친구 추가 허용',
          desc: '내 전화번호를 알고 있는 사용자가 나를 전화번호로 친구\n추가하는 것을 허용합니다.',
          toggle: true,
        },
        { key: 'recommend', title: '친구 추천 허용', desc: '나를 다른 친구에게 추천하는 것을 허용합니다.', toggle: true },
      ],
    },
    {
      title: '친구 관리',
      rows: [
        { key: 'hidden', title: '숨긴 친구 관리', to: '/settings/friends/hidden' },
        { key: 'blocked', title: '차단 친구 관리', to: '/settings/friends/blocked' },
      ],
    },
    {
      title: '친구 보기 설정',
      rows: [{ key: 'memorial', title: '기억할 친구 보기', desc: '친구 목록에서 추모 프로필로 전환된 친구를 보여줍니다.', toggle: true }],
    },
  ]
  return <SettingsSubPage id="friends" title="친구" sections={sections} />
}

const CHAT_SECTIONS: SubSection[] = [
  {
    title: '채팅방',
    rows: [
      { key: 'folder', title: '채팅방 폴더', sub: '사용 중' },
      {
        key: 'typing',
        title: '메시지 입력 중 상태 보기',
        desc: '채팅방에서 친구가 메시지 입력 중인 상태를 확인하고, 내\n상태도 공유할 수 있습니다.',
        toggle: true,
      },
      { key: 'order', title: '채팅방 순서 정렬', sub: '최신 순' },
      {
        key: 'groupJoin',
        title: '그룹채팅방 참여 설정',
        desc: '내 친구 목록에 없는 사용자가 그룹채팅방에 초대하는\n경우 메시지를 읽기 전에 해당 채팅방의 정보를 확인하여\n대화 참여 여부를 선택할 수 있습니다.',
        toggle: false,
      },
      { key: 'openChats', title: '내 오픈채팅방 관리' },
    ],
  },
  {
    title: '미디어',
    rows: [
      { key: 'autoplay', title: '동영상 말풍선 자동재생', desc: '채팅방에서 내려받은 동영상을 말풍선에서 자동으로\n재생합니다.', toggle: true },
      { key: 'innerPlayer', title: '내부플레이어로 동영상 재생', desc: '비활성화 시 기기에 설치된 동영상 플레이어로\n재생됩니다.', toggle: true },
    ],
  },
]

export function ChatSettingsPage() {
  return <SettingsSubPage id="chat" title="채팅" sections={CHAT_SECTIONS} />
}

const PRIVACY_SECTIONS: SubSection[] = [
  {
    title: '개인 정보',
    rows: [
      { key: 'info', title: '개인정보 관리' },
      { key: 'memorial', title: '추모 프로필 설정' },
    ],
  },
  {
    title: '보안',
    rows: [
      { key: 'devices', title: '기기 연결 관리' },
      { key: 'lock', title: '화면 잠금', sub: '사용 안 함' }, // PrivacySettingsPage 가 잠금 상태로 바꿔 끼움
      { key: 'password', title: 'My 비밀번호 관리' },
    ],
  },
  {
    title: '보관함',
    rows: [
      { key: 'payment', title: '내 결제' },
      { key: 'gifts', title: '선물함' },
      { key: 'items', title: '아이템함' },
    ],
  },
]

/**
 * 개인/보안. "화면 잠금" 줄만 살아 있다(2026-12-21): 꺼져 있으면 암호 정하기 화면으로, 켜져 있으면 메뉴(암호 변경 · 화면 잠금 해제).
 * 켜진 뒤의 줄 글("사용 중")과 메뉴 모양·글은 기준에 없다(미확인 — 채팅방 폴더 줄의 "사용 중"을 따랐다).
 */
export function PrivacySettingsPage() {
  const { hash } = useLockSettings()
  const navigate = useNavigateOnce()
  const [menu, setMenu] = useState(false)
  const sections = PRIVACY_SECTIONS.map((sec) => ({
    ...sec,
    rows: sec.rows.map((r) =>
      r.key === 'lock'
        ? { ...r, sub: hash ? '사용 중' : '사용 안 함', onPress: () => (hash ? setMenu(true) : navigate('/settings/privacy/lock')) }
        : r,
    ),
  }))
  return (
    <>
      <SettingsSubPage id="privacy" title="개인/보안" sections={sections} />
      <MenuDialog
        open={menu}
        onClose={() => setMenu(false)}
        title="화면 잠금"
        testId="lock-menu"
        items={[
          { label: '암호 변경', testId: 'lock-menu-change', onPress: () => { setMenu(false); navigate('/settings/privacy/lock') } },
          { label: '화면 잠금 해제', testId: 'lock-menu-off', onPress: () => { setMenu(false); void setLockCode(null) } },
        ]}
      />
    </>
  )
}
