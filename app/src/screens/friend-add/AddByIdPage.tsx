import { useState, type MouseEvent } from 'react'
import { useGoBack } from '@/app/navigation'
import { Editable } from '@/components/edit/Editable'
import { openMyProfileSheet } from '@/components/edit/editMenuActions'
import { SubAppBar } from '@/components/ui/SubAppBar'
import { useMe } from '@/data/hooks'

/*
 * 카카오톡 ID로 추가(주소 /add-friend/id). 친구 추가 시트의 "카카오톡 ID" 로 연다(video3 k009 → k010, 시트 자리를 바꿔 연다).
 * 기준: screenshots3 #09(720x1600 스크린샷, 아래 값은 모두 여기서 잼), video3 k010~k011(f0473~f0551, 커서·키보드).
 *
 * 위에서부터(화면 y):
 *   - 머리줄(공용 SubAppBar): ← · "카카오톡 ID로 추가"(잉크 107..345, 줄중심 104.2, 700) · "확인"(잉크 642..686, #a3a3a3 꺼짐).
 *   - 입력칸: 자리 글자 "친구 카카오톡 ID" 30.5u(textfit 30.6·30.4) 400, 잉크 시작 x 32, 줄중심 227.5, #949494.
 *     열리자마자 커서가 칸 앞에 선다(video3 f0473·f0480: 파란 커서 x 30..34). 키보드는 시스템이 조금 뒤 올린다(f0488~f0505).
 *   - 밑줄: x 30..690, y 270..272(두께 2), #767676. 커서가 있을 때(f0480·f0528)와 키보드를 내린 스크린샷(#09)이 같은 색이다.
 *   - 글자 수 "0/20": 23.5u 400 #767676, 잉크 오른쪽 끝 688, 줄중심 301.2. 칸의 최대 글자 수 20 은 이 표시에서 왔다.
 *   - "내 아이디" 칸: x 30..690, y 344..420, 바탕 #f7f7f7, 모서리 각짐(344 줄의 x 30 이 이미 #f7f7f7).
 *     왼쪽 "내 아이디" 22.75u(textfit 22.7) 400 #424242, 잉크 시작 57, 줄중심 381.8 / 오른쪽 내 카카오톡 아이디, 같은 글자, 잉크 오른쪽 끝 664.
 * 기준에 없는 것(만들지 않음): 찾기 결과 화면 → "확인"은 늘 꺼진 모습이고 눌러도 아무 일 없다(글자를 쳐도 켜지는지는 미확인 — 친 장면이 없다).
 *   입력칸의 지우기 ⓧ 도 친 장면이 없어 그리지 않는다.
 * 입력칸이 아닌 곳을 눌러도 커서가 남는다(연락처로 추가와 같은 규칙 — 안드로이드 버튼은 포커스를 가져가지 않는다, AddByContactPage).
 * 나갈 때(← · 시스템 뒤로)는 화면이 70 아래로 밀린 뒤 친구 탭이 나온다(video3 f0552~f0557, 연락처·QR 과 같은 'push-down') —
 *   앱 틀(routeTransitions.ts)의 일이라 docs/requests/video3-friends.md 에 요청했다.
 * 편집 모드: "내 아이디" 칸을 누르면 내 프로필 시트(편집 메뉴의 "내 프로필 편집"과 같은 것)에서 카카오톡 아이디를 고친다.
 * 빈 계정: 아이디가 빈칸이면 오른쪽이 비어 있다(빈 모습의 기준은 없다 — 지어내지 않는다).
 */

/** 아이디 최대 글자 수("0/20") */
const ID_MAX = 20

export function AddByIdPage() {
  const goBack = useGoBack('/friends')
  const me = useMe()
  const [talkId, setTalkId] = useState('')
  const editMe = () => {
    if (me) openMyProfileSheet(me)
  }
  return (
    <div className="relative h-full overflow-hidden bg-white" onMouseDown={keepInputFocus} data-testid="friend-add-id-page">
      <div style={{ paddingTop: 'var(--inset-top)' }}>
        <SubAppBar
          title="카카오톡 ID로 추가"
          onBack={goBack}
          backTestId="friend-add-id-back"
          action={{ label: '확인', enabled: false, onPress: doNothing, testId: 'friend-add-id-confirm' }}
        />
        {/* 머리줄 아래(화면 y 160)가 이 상자의 위 끝. 안의 top 값 = 화면 y − 160. 좌우 여백 30 */}
        <div className="relative mx-30">
          {/* 줄 상자 40 의 가운데 = 227.5 → 윗변 207.5. 상자 왼쪽 31.5 에서 우리 글꼴의 "친" 잉크가 32 에 온다(ContactField 와 같은 자리) */}
          <input
            value={talkId}
            onChange={(e) => setTalkId(e.target.value)}
            maxLength={ID_MAX}
            placeholder="친구 카카오톡 ID"
            aria-label="친구 카카오톡 ID"
            autoFocus
            autoComplete="off"
            autoCapitalize="off"
            enterKeyHint="done"
            data-testid="friend-add-id-input"
            className="absolute top-47.5 right-0 left-1.5 h-40 fs-30.5 leading-40 text-ink caret-[#146bc1] outline-none placeholder:text-[#949494]"
          />
          <span aria-hidden className="absolute top-110 right-0 left-0 h-2 bg-[#767676]" />
          <p className="absolute top-126.25 right-0 fs-23.5 leading-30 text-[#767676]" data-testid="friend-add-id-count">
            {talkId.length}/{ID_MAX}
          </p>
          <Editable onEdit={editMe}>
            <div className="absolute top-184 right-0 left-0 h-76 bg-[#f7f7f7] fs-22.75 leading-30 text-[#424242]" data-testid="friend-add-id-mine">
              <span className="absolute top-22.75 left-26">내 아이디</span>
              {/* 아이디가 길면 "내 아이디" 뒤(x 180)에서 말줄임 — 기준에는 짧은 값뿐이라 긴 값의 처리는 미확인 */}
              <span className="absolute top-22.75 right-25 max-w-455 truncate" data-testid="friend-add-id-mine-value">
                {me?.talkId}
              </span>
            </div>
          </Editable>
        </div>
      </div>
    </div>
  )
}

function doNothing() {}

/** 입력칸이 아닌 곳을 눌러도 입력칸의 포커스가 남게(AddByContactPage 의 keepInputFocus 와 같은 까닭) */
function keepInputFocus(e: MouseEvent) {
  if (!(e.target instanceof HTMLInputElement)) e.preventDefault()
}
