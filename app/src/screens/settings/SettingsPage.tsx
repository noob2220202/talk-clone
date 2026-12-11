import { getFlag } from '@/app/flags'
import { useGoBack } from '@/app/navigation'
import { SearchIcon } from '@/components/icons/AppBarIcons'
import { SubAppBar } from '@/components/ui/SubAppBar'
import { useContent } from '@/data/content'
import { useMe } from '@/data/hooks'
import { u } from '@/lib/u'
import { SettingsList } from './SettingsList'
import { MembershipBand, MyInfoRow } from './SettingsTop'
import { settingsAccountOf } from './account'
import { SETTINGS_DEFAULT, SETTINGS_KEY, normalizeSettings } from './content'

/*
 * 설정(/settings). 기준: 스크린샷 3 #32(맨 위)·#33(맨 아래), 영상 3 k076~k079(110.5~118.7초, 더보기 톱니 → 설정 → ←).
 *
 * - 상단바(화면 48..160)는 고정이고 아래 경계선·그림자가 없다. ← 잉크 35..68 × 88..120, "설정" 잉크 x 106..158(30.7 굵게)
 *   = 공용 SubAppBar 의 ← ·제목 자리. 오른쪽 돋보기 잉크 647..683 × 86..122 = 상단바 돋보기(SearchIcon, 가운데 x 512)를 153 옮긴 자리
 *   → 48 칸을 x 641..689 에 둔다(오른쪽 여백 31, 누름 칸 64 의 오른쪽 여백 23).
 * - 목록(화면 160..)만 스크롤된다. 스크롤 막대는 영상 3 f3145~f3229 에 보이지 않는다.
 * - 맨 아래: 앱 관리 줄 끝(#33 y 1544)에서 화면 끝까지 56 = 여백 28 + 제스처 바 28.
 * - 돋보기·관리·목록 줄을 눌러 열리는 화면은 기준에 없어 아무 일이 없다.
 * - 들어오는 움직임(아래에서 올라오며 나타남)과 나갈 때의 움직임은 공용 화면 전환이 맡는다(docs/requests/video3-chrome.md).
 * - 검사용 플래그 settingsLoading(기본 false): true 면 본문을 비운다(상단바만 있는 흰 화면). 영상 3 f3101~f3106(short-04 f3104)에서
 *   창이 아직 올라오는 중(← 잉크 127..159 → 109..141, 멈춘 자리 88..120)일 때 본문이 비어 있다가 f3107 에 한 번에 나타난다.
 *   불러오는 중 모습이라 기본 동작으로는 만들지 않는다(COMMON 4.4).
 */
export function SettingsPage() {
  const goBack = useGoBack('/more')
  const me = useMe()
  // 판 번호·N 표는 화면 내용, 전화번호·이메일은 데이터의 나(옛 저장소면 화면 내용에 남은 옛 값 — account.ts)
  const stored = useContent<unknown>(SETTINGS_KEY, SETTINGS_DEFAULT)
  const content = normalizeSettings(stored)
  const account = settingsAccountOf(me, stored)
  const loading = getFlag('settingsLoading', false)
  return (
    <div data-testid="settings-page" className="flex h-full flex-col overflow-hidden bg-surface">
      <div className="shrink-0" style={{ paddingTop: 'var(--inset-top)' }}>
        <SubAppBar
          title="설정"
          onBack={goBack}
          testId="settings-appbar"
          backTestId="settings-back"
          right={
            <button type="button" aria-label="검색" data-testid="settings-search" className="mr-23 flex size-64 items-center justify-center text-ink">
              <SearchIcon />
            </button>
          }
        />
      </div>
      <div
        data-scroll-root
        data-testid="settings-scroll"
        className="min-h-0 flex-1 overflow-y-auto"
        style={{ paddingBottom: `calc(${u(28)} + var(--inset-bottom))` }}
      >
        {loading ? null : (
          <>
            {/* 내 정보가 아직 없으면(빈 계정을 읽는 중) 그 줄만 비워 두고 나머지는 그대로 그린다 */}
            {me ? <MyInfoRow me={me} account={account} /> : <div className="h-151" />}
            <MembershipBand />
            <div className="h-38" />
            <SettingsList content={content} account={account} />
          </>
        )}
      </div>
    </div>
  )
}
