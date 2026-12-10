import { useRef, useState, type MouseEvent } from 'react'
import { useNavigate } from 'react-router'
import { useGoBack } from '@/app/navigation'
import { EditAddButton } from '@/components/edit/EditAddButton'
import { Editable } from '@/components/edit/Editable'
import { useEditMode } from '@/components/edit/editMode'
import { SubAppBar } from '@/components/ui/SubAppBar'
import { findFriendByPhone, openDirectRoom } from '@/data/actions'
import { useContent } from '@/data/content'
import type { Friend } from '@/data/types'
import { ContactField } from '@/screens/friend-add/ContactField'
import { COUNTRY_KEY, countryOf, DEFAULT_COUNTRY } from '@/screens/friend-add/content'
import { openCountrySheet, openNewPhoneFriendSheet } from '@/screens/friend-add/friendAddSheets'
import { ChevronDownIcon } from '@/screens/friend-add/icons'
import { PressFade } from '@/screens/friend-add/PressFade'
import { RegisteredFriendCard } from '@/screens/friend-add/RegisteredFriendCard'

/*
 * 연락처로 추가(주소 /add-friend/contact). 친구 추가 시트의 "연락처" 로 연다. 기준: video1 t035~t067(영상이라 ±2).
 *
 * 상태(명세 0절):
 *   S3 빈 칸 — 열리자마자 전화번호 칸에 포커스(커서·진한 밑줄). 키보드는 시스템이 조금 뒤 올린다(S4).
 *   S5 번호 입력 중 — 번호 칸 ⓧ, "확인" 회색.
 *   S6 이름 입력 — 번호와 이름이 둘 다 1글자 이상이면 "확인" 검정(t042 회색, t043·t054~t060 검정, t061 회색).
 *   S7 "확인" → 이미 등록된 친구 — 입력칸 셋이 흐려지고(막힘) 키보드가 내려가며 결과 카드.
 *   S8 "확인" → 추가할 수 없음 — 문구 한 줄만 더해지고 포커스·키보드·"확인" 은 그대로. 고쳐 입력해도 문구는 남는다.
 * 결과 판정은 데이터 층(findFriendByPhone: 전화번호가 같은 친구)이 한다. 더미 번호는 명세 4절.
 * 키보드가 올라와도 내용은 밀리지 않는다(t040 = t035): 모두 위에서부터 고정된 자리다.
 * 나갈 때(← · 시스템 뒤로 · 1:1채팅) 화면이 70 아래로 밀리는 움직임은 앱 틀(app/RouteStage.tsx 의 'push-down')이 그린다.
 *
 * 편집 모드(docs/api/friend-add.md "편집 모드"): "+" = 번호로 찾을 수 있는 친구 더하기(처음 값은 입력칸의 번호·이름),
 * 국가 줄을 누르면 국가 시트(화면 내용 'friend-add.country'), 결과 카드의 친구 이름을 누르면 그 친구 시트.
 */

type Field = 'phone' | 'name'
type Result = { kind: 'none' } | { kind: 'notFound' } | { kind: 'registered'; friend: Friend }

/** 이름 최대 글자 수(글자 수 표시 "0/20") */
const NAME_MAX = 20

export function AddByContactPage() {
  const navigate = useNavigate()
  const goBack = useGoBack('/friends')
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [focused, setFocused] = useState<Field | null>(null)
  const [result, setResult] = useState<Result>({ kind: 'none' })
  // "1:1채팅" 을 빠르게 두 번 눌러도 방 열기는 한 번(두 번째가 /chats 바꾸기를 한 번 더 하면 방이 기록에서 밀려난다)
  const chatStarted = useRef(false)

  const locked = result.kind === 'registered'
  const canConfirm = !locked && phone.length > 0 && name.length > 0

  const confirm = async () => {
    const friend = await findFriendByPhone(phone)
    if (!friend) {
      setResult({ kind: 'notFound' })
      return
    }
    // 키보드를 내린다(포커스를 뺀다). 입력칸은 막힌다(t044~t047)
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    setResult({ kind: 'registered', friend })
  }

  // "1:1채팅": 그 친구와의 1:1 방(없으면 빈 방)을 연다. 이 화면 자리를 채팅 탭으로 바꾸고 그 위에 방을 쌓는다
  // → 방에서 뒤로 가면 채팅 탭(video1 t068~t071).
  const startChat = async (friendId: string) => {
    if (chatStarted.current) return
    chatStarted.current = true
    try {
      const roomId = await openDirectRoom(friendId)
      await navigate('/chats', { replace: true })
      await navigate(`/chat/${roomId}`)
    } finally {
      // 실패하면(그 사이 친구가 지워짐 등) 다시 누를 수 있게. 성공하면 이 화면은 이미 빠져 있다
      chatStarted.current = false
    }
  }

  const field = (key: Field) => ({
    focused: focused === key,
    disabled: locked,
    onFocus: () => setFocused(key),
    onBlur: () => setFocused((f) => (f === key ? null : f)),
  })

  return (
    <div className="relative h-full overflow-hidden bg-white" onMouseDown={keepInputFocus} data-testid="friend-add-contact-page">
      <div style={{ paddingTop: 'var(--inset-top)' }}>
        <SubAppBar
          title="연락처로 추가"
          onBack={goBack}
          backTestId="friend-add-contact-back"
          action={{ label: '확인', enabled: canConfirm, onPress: () => void confirm(), testId: 'friend-add-confirm' }}
        />
        {/* 머리줄 아래(화면 y 160)가 이 상자의 위 끝. 안의 top 값 = 화면 y − 160. 좌우 여백 30 */}
        <div className="relative mx-30">
          <CountryRow disabled={locked} />
          <ContactField
            {...field('phone')}
            top={110.5}
            value={phone}
            onChange={setPhone}
            placeholder="전화번호"
            type="tel"
            enterKeyHint="next"
            autoComplete="off"
            autoFocus
            testId="friend-add-phone"
            clearTestId="friend-add-phone-clear"
          />
          <ContactField
            {...field('name')}
            top={215.5}
            value={name}
            onChange={setName}
            placeholder="친구 이름"
            type="text"
            maxLength={NAME_MAX}
            enterKeyHint="done"
            autoComplete="off"
            testId="friend-add-name"
            clearTestId="friend-add-name-clear"
          />
          {/* 글자 수: 23.5u(textfit 24.0) #747474, 잉크 오른쪽 끝 688, 줄 가운데 509.5(textfit 509.4). 막혀도 색이 그대로(t046) */}
          <p className="absolute top-334.5 right-0 fs-23.5 leading-30 text-[#747474]" data-testid="friend-add-name-count">
            {name.length}/{NAME_MAX}
          </p>
          {result.kind === 'notFound' && (
            // 25u(textfit 24.9), 가운데 x 360, 잉크 y 689..711 → 줄 가운데 701. 키보드가 숫자로 바뀌어도(t057) 같은 자리
            <p className="absolute inset-x-0 top-524 text-center fs-25 leading-34 text-[#3c3c3c]" data-testid="friend-add-error">
              입력하신 번호를 친구로 추가할 수 없습니다.
            </p>
          )}
          {result.kind === 'registered' && (
            <RegisteredFriendCard
              found={result.friend}
              onChat={() => void startChat(result.friend.id)}
              // 편집 모드에서 그 친구를 지우면 결과 카드를 걷는다(지운 친구가 남아 보이지 않게)
              onDeleted={() => setResult({ kind: 'none' })}
            />
          )}
        </div>
      </div>
      {/* 편집 모드에서만 보이는 "+"(EDITING 1절 "추가"): 번호로 찾을 수 있는 친구를 더한다. 화면 배치는 밀지 않는다(떠 있는 층) */}
      <EditAddButton label="번호로 찾을 친구 추가" onPress={() => openNewPhoneFriendSheet(phone, name)} />
    </div>
  )
}

/*
 * 국가 줄 "대한민국 +82 ∨" (화면 y 165.5..270.5). 나라는 화면 내용(기본값 DEFAULT_COUNTRY, 바꾼 값 'friend-add.country').
 * 누른 결과는 기준에 없다 → 평소에는 눌림만. 편집 모드에서 누르면 국가 시트.
 *   - 글자 30.5u(textfit 30.8), 줄 가운데 227.5 → 줄 상자(40) 윗변이 줄 위에서 42.
 *     시작 x 31.5: 입력칸 글자와 같은 자리(ContactField). 기준 잉크 왼쪽 끝 34, 우리 글꼴로 33.5.
 *     글자 칸은 x 31.5..644(∨ 왼쪽 끝 654 와 10 띄움). 나라 이름이 길면 거기서 말줄임 — 기준에는 이 값뿐이라 긴 값의 처리는 미확인.
 *   - ∨ 칸 (654,218) 27x16. 막히면(S7) 글자·∨ 모두 #c3c3c3. 밑줄은 늘 #cbcbcb(막혀도 같음, ContactField 설명).
 * 편집 모드에서는 막혀도(결과 카드가 뜬 뒤) 단추를 막지 않는다: 막힌 단추(disabled)는 click 을 내지 않아
 * 점선만 보이고 눌러도 국가 시트가 열리지 않았다(verify-friend-add). 막힌 색은 그대로라 모습은 같다.
 */
function CountryRow({ disabled }: { disabled: boolean }) {
  const country = countryOf(useContent<object>(COUNTRY_KEY, DEFAULT_COUNTRY))
  const editing = useEditMode()
  return (
    <Editable onEdit={openCountrySheet}>
      <PressFade
        disabled={disabled && !editing}
        data-testid="friend-add-country"
        className={`absolute top-5.5 left-0 h-105 w-full ${disabled ? 'text-[#c3c3c3]' : 'text-ink'}`}
      >
        <span className="absolute top-42 right-46 left-1.5 truncate text-left fs-30.5 leading-40">
          {country.name} {country.dialCode}
        </span>
        <ChevronDownIcon className="absolute top-52.5 left-624 h-16 w-27" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-2 bg-[#cbcbcb]" />
      </PressFade>
    </Editable>
  )
}

/*
 * 입력칸이 아닌 곳(확인·ⓧ·빈 곳)을 눌러도 입력칸의 포커스가 남게 한다.
 * 기준(t054): "확인" 을 누른 뒤에도 이름 칸의 커서·진한 밑줄·키보드가 그대로다(안드로이드에서 버튼은 포커스를 가져가지 않는다).
 * 브라우저는 mousedown 의 기본 동작으로 포커스를 옮기므로, 입력칸이 아닌 곳에서는 그 기본 동작을 막는다.
 */
function keepInputFocus(e: MouseEvent) {
  if (!(e.target instanceof HTMLInputElement)) e.preventDefault()
}
