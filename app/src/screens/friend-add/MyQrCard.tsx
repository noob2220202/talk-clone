import { Editable } from '@/components/edit/Editable'
import { openMyProfileSheet } from '@/components/edit/editMenuActions'
import { Pressable } from '@/components/ui/Pressable'
import { useContent } from '@/data/content'
import { useMe } from '@/data/hooks'
import { useImageSrc } from '@/data/images'
import { QR_CARD, QR_CARD_KEY, qrCardOf } from '@/screens/friend-add/content'
import { openQrCardSheet } from '@/screens/friend-add/friendAddSheets'
import { ShareIcon } from '@/screens/friend-add/icons'
import { MyQrCode } from '@/screens/friend-add/MyQrCode'

/*
 * 친구 추가 시트 아래(어둠막 위)에 뜨는 내 QR 카드 + 공유 버튼. 시트와 한 층이라 함께 내려온다(TopSheet 의 below).
 *
 * 잰 값(friend-add-qr.jpg, 화면 좌표):
 *   - 카드 x 180..540, y 615..1059 (360 x 444), 바탕 #fbebc9, 모서리 반지름 30, 그림자 없음.
 *     시트 아래 끝(325)에서 카드 위까지 290.
 *   - 이름: 시작 x 211, 줄 가운데 y 666, 27.5u 굵게. 아이디: 줄 가운데 y 701, 23.5u. 글자색 #2a2823(굵은 획 가운데 화소).
 *   - 캐릭터 그림 (412,626) 112x103. 아래 끝이 QR 흰 판에 가린 모양 그대로 잘라 왔으므로 흰 판보다 아래 층에 둔다.
 *   - QR 흰 판 (210,729) 300x300, 반지름 10. 판 안쪽 여백 15 에 무늬 270x270.
 *   - 공유 버튼: 흰 원 지름 98, 가로 311..409 · 세로 1104..1202 (카드 아래 끝에서 45 아래).
 * 이름·아이디는 데이터(useMe)에서 읽는다. 길면 한 줄에서 말줄임(…)으로 자르고 캐릭터(x 412) 앞에서 멈춘다
 * — 기준에는 짧은 값뿐이라 긴 값의 처리는 미확인이다(명세 7절). 캐릭터 그림·QR 주소의 앞부분은 화면 내용(content.ts 의 기본값,
 * 바꾼 값은 content 표 'friend-add.qrCard').
 * 데이터를 읽기 전(me 가 아직 없음)에는 카드 바탕·흰 판만 그린다.
 *
 * 편집 모드(docs/api/friend-add.md "편집 모드"): 이름·아이디를 누르면 내 프로필 시트(편집 메뉴의 "내 프로필 편집"과 같은 것),
 * 캐릭터 그림·QR 흰 판을 누르면 QR 카드 시트(그림·QR 주소 앞부분). 감싸는 요소를 만들지 않으므로 평소 모습은 그대로다.
 */

/*
 * 아이디에 짝 없는 서로게이트(반쪽 난 글자)가 있으면 encodeURIComponent 가 URIError 를 던져 화면 전체가 오류 화면이 된다
 * (검증에서 아이디에 U+D800 을 넣어 확인). UTF-8 로 한 번 옮겼다 되돌리면 그 글자만 U+FFFD 로 바뀐다.
 */
const wellFormed = (text: string) => new TextDecoder().decode(new TextEncoder().encode(text))

export function MyQrCard() {
  const me = useMe()
  const card = qrCardOf(useContent<object>(QR_CARD_KEY, QR_CARD))
  // 기본 그림('/assets/…')은 그대로, 고른 사진('img:…')은 저장소에서 읽은 주소. 읽는 동안·지운 사진이면 그리지 않는다
  const characterSrc = useImageSrc(card.character ?? undefined)
  const editMe = () => {
    if (me) openMyProfileSheet(me)
  }
  return (
    <div className="pt-290">
      <section className="relative mx-auto h-444 w-360 r-30 bg-[#fbebc9] text-[#2a2823]" aria-label="내 QR 코드" data-testid="friend-add-qr-card">
        {characterSrc && (
          <Editable onEdit={openQrCardSheet}>
            {/* object-contain: 고른 그림이 자리와 비율이 달라도 잘리지 않게. 기본 그림은 자리와 크기가 같아 평소 모습 그대로 */}
            <img src={characterSrc} alt="" className="absolute top-11 left-232 h-103 w-112 object-contain" data-testid="friend-add-qr-character" />
          </Editable>
        )}
        {/* 글자 칸 x 210..400: 캐릭터 왼쪽 끝(412)과 12 띄운다 */}
        <Editable onEdit={editMe}>
          <p className="absolute top-34 left-30 w-190 truncate fs-27.5 leading-34 font-bold" data-testid="friend-add-qr-name">
            {me?.name}
          </p>
        </Editable>
        <Editable onEdit={editMe}>
          <p className="absolute top-71 left-30 w-190 truncate fs-23.5 leading-30" data-testid="friend-add-qr-id">
            {me?.talkId}
          </p>
        </Editable>
        <Editable onEdit={openQrCardSheet}>
          <div className="absolute top-114 left-30 size-300 r-10 bg-white p-15" data-testid="friend-add-qr-board">
            {me && <MyQrCode value={card.linkBase + encodeURIComponent(wellFormed(me.talkId))} className="block size-270" />}
          </div>
        </Editable>
      </section>
      {/* 눌렀을 때의 결과는 기준에 없다 → 공용 눌림 원만 보이고 아무 일도 하지 않는다 */}
      <Pressable
        shape="circle"
        circleSize={98}
        aria-label="공유"
        data-testid="friend-add-share"
        className="mx-auto mt-45 block size-98 rounded-full bg-white text-[#1a1a1a]"
      >
        <ShareIcon className="block size-98" />
      </Pressable>
    </div>
  )
}
