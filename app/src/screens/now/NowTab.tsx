import { useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router'
import { getFlag } from '@/app/flags'
import { useNavigateOnce } from '@/app/navigation'
import { ChipTabs } from '@/components/chrome/ChipTabs'
import { CountBadge } from '@/components/chrome/CountBadge'
import { MainAppBar } from '@/components/chrome/MainAppBar'
import { TabScreen } from '@/components/chrome/TabScreen'
import { useTabBadgeValues } from '@/components/chrome/tabBadgeValues'
import { EditAddButton } from '@/components/edit/EditAddButton'
import { OpenChatAddIcon, SearchIcon, SettingsIcon } from '@/components/icons/AppBarIcons'
import { useNow } from '@/lib/clock'
import { u } from '@/lib/u'
import type { OpenChatRow as OpenChatRowContent } from '@/screens/now/content'
import { buildItems } from '@/screens/now/list'
import { LIST_GAP_TOP } from '@/screens/now/metrics'
import { NowAdRow, NowSkeletonRow } from '@/screens/now/NowAdRow'
import { NowBanner } from '@/screens/now/NowBanner'
import { OpenChatRow } from '@/screens/now/OpenChatRow'
import { openNewRowSheet, openRowSheet, type OpenRoomChoice } from '@/screens/now/sheets'
import { useNowAds, useNowBanner, useOpenChatRows } from '@/screens/now/useNowContent'
import { useOpenRooms } from '@/screens/room-open/useOpenRooms'

/*
 * 지금 탭(기준: 스크린샷 3 #22, 영상 3 k034·k085, 옛 video1 t109~t125 — docs/spec/now.md).
 *   머리 영역: 상단바 "지금"(아이콘 가운데 x 515 / 590 / 665 — 다른 탭보다 오른쪽, #22 잉크 497..533 · 568..612 · 647..683) + 칩 줄
 *   칩: "오픈채팅" + 숫자 배지(선택) / "숏폼"(#22: 247..356, 글자 278..325 — 옛 now.jpg 의 하트 그림 + "취향저격 숏폼" 은 새 자료에 없다)
 *   본문: 광고 배너 → 오픈채팅 줄 + 광고 줄(list.ts)
 * 칩 숫자는 하단 탭 "지금" 배지와 같은 값이다(#22 둘 다 24 — 값은 chrome 의 탭 배지 내용).
 * "숏폼" 칩·상단바 검색 밖의 아이콘·광고를 누른 뒤의 화면은 기준에 없다 → 눌러도 아무 일 없음(눌림 표시만).
 *
 * 플래그(검사용, 기본 동작은 플래그 없이 완전하다 — COMMON 4.4):
 *   nowLoading=true        본문이 빈 흰 면(영상 3 f1334, 들어온 첫 프레임)
 *   nowAdPlaceholder=true  배너 자리가 비고 광고 줄이 회색 자리(영상 3 f1337~f1340)
 *   nowAds=video3a|video3b 영상 3 의 광고 묶음(content.ts)
 */
export function NowTab() {
  const navigate = useNavigate()
  const go = useNavigateOnce()
  const count = useTabBadgeValues().now
  const banner = useNowBanner()
  const ads = useNowAds()
  const rows = useOpenChatRows()
  const rooms = useOpenRooms()
  const clock = useNow()
  const loading = getFlag('nowLoading', false)
  const adPlaceholder = getFlag('nowAdPlaceholder', false)

  const items = useMemo(() => buildItems(rows ?? [], ads), [rows, ads])
  const choices = useMemo((): OpenRoomChoice[] => (rooms ?? []).map((room) => ({ id: room.id, title: room.title })), [rooms])
  // 이어 둔 방이 지워졌으면(편집 모드 방 시트의 삭제) 눌러도 아무 일 없음 — 없는 방 주소로 갔다가 되돌아오는 깜빡임을 막는다
  const enter = useCallback(
    (openId: string) => {
      if (rooms?.some((room) => room.id === openId)) go(`/open/${encodeURIComponent(openId)}`)
    },
    [go, rooms],
  )
  const editRow = useCallback(
    (row: OpenChatRowContent) => openRowSheet(row, { rows: rows ?? [], rooms: choices, openRooms: rooms ?? [] }),
    [rows, choices, rooms],
  )

  return (
    <TabScreen
      appBar={
        <MainAppBar
          title="지금"
          actionCenters={[515, 590, 665]}
          actions={[
            { key: 'search', label: '검색', icon: <SearchIcon />, onClick: () => navigate('/search'), testId: 'now-search' },
            { key: 'openchat', label: '오픈채팅 만들기', icon: <OpenChatAddIcon /> },
            { key: 'settings', label: '설정', icon: <SettingsIcon /> },
          ]}
        />
      }
      subBar={
        <ChipTabs
          value="openchat"
          items={[
            { key: 'openchat', label: '오픈채팅', badge: count > 0 && <CountBadge count={count} />, testId: 'now-chip-openchat' },
            { key: 'shortform', label: '숏폼', testId: 'now-chip-shortform' },
          ]}
        />
      }
    >
      {!loading && (
        <>
          <NowBanner banner={banner} hidden={adPlaceholder} />
          <div style={{ paddingTop: u(LIST_GAP_TOP) }} data-testid="now-list">
            {items.map((item) =>
              item.kind === 'row' ? (
                <OpenChatRow key={item.row.id} row={item.row} now={clock} onEnter={enter} onEdit={editRow} />
              ) : adPlaceholder ? (
                <NowSkeletonRow key={`ad-${item.index}`} />
              ) : (
                <NowAdRow key={`ad-${item.index}`} ad={item.ad} index={item.index} />
              ),
            )}
          </div>
        </>
      )}
      <EditAddButton
        label="오픈채팅 줄 추가"
        onPress={() => openNewRowSheet({ rows: rows ?? [], rooms: choices, openRooms: rooms ?? [] })}
        testId="now-edit-add"
      />
    </TabScreen>
  )
}
