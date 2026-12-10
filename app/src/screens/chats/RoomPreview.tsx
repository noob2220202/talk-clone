import { useContent } from '@/data/content'
import { useImageSrc } from '@/data/images'
import type { LastMessage } from '@/data/types'
import { previewText } from '@/data/preview'
import { u } from '@/lib/u'
import { CHATS_EMOTICON_THUMBS_KEY, EMOTICON_THUMBS, sanitizeEmoticonThumbs } from '@/screens/chats/content'
import { LINE_H, SUB_TEXT_COLOR } from '@/screens/chats/metrics'

/*
 * 채팅방 줄의 미리보기(명세 1.1.4, 1.1.6, 2.3). 25u 보통 굵기 #767676, 줄 높이 39.
 *
 * 최대 2줄, 넘치면 2줄째 끝에 "…" — 기준에서 본 네 가지 모양이 모두 CSS line-clamp 하나로 그대로 나온다
 * (확인한 법: 아래 네 모양이 되는 글을 이 줄과 같은 글꼴·폭·클래스로 캡처 도구의 브라우저(Edge)에 그려, 기준 줄의 "…" 자리와 견줬다.
 *  결과와 잰 값은 명세 2.3 "만든 법"):
 *   - 2줄째가 빈 줄이고 뒤에 글이 더 있음 → 2줄째에 "…" 만(chats.jpg 1·7번 줄)
 *   - 1줄짜리 글이 칸보다 길어 2줄째로 넘어가고 뒤에 줄이 더 있음 → "예정이에요." 바로 뒤에 "…"(t077 카카오페이 "…요....")
 *   - 2줄째가 칸을 넘음 → 칸 끝에서 자르고 "…"(t077 배달의민족)
 *   - 2줄 이하 → 그대로
 * "…" 는 글꼴의 말줄임 글자(U+2026)다. 기준의 점 세 개(잉크 x 145..158)와 우리 것(145..157)이 1 안으로 같다. 세로는 우리 것이 2 아래(글꼴 차이, chats.jpg 1·7번 줄).
 * 줄바꿈 규칙: 한글도 낱말 단위로 넘긴다(break-keep). t077 의 두 미리보기가 다음 낱말의 첫 글자가 들어갈 자리가 있는데도
 *   빈칸에서 넘어갔다(첫 줄 잉크 끝 489 · 516, 글자 칸 끝 약 570). 칸보다 긴 낱말(주소 등)만 아무 데서나 자른다(wrap-anywhere).
 * 빈칸은 그대로 둔다(whitespace-pre-wrap): 글의 빈칸 두 개·줄바꿈이 기준에서도 그대로 보인다(chats.jpg 1번 줄 미리보기의 빈칸 두 개).
 */
export function RoomPreview({ last }: { last: Pick<LastMessage, 'kind' | 'text' | 'emoticon'> }) {
  if (last.kind === 'emoticon') return <EmoticonPreview name={last.emoticon} />
  return (
    <p
      className="line-clamp-2 fs-25 whitespace-pre-wrap break-keep wrap-anywhere"
      style={{ lineHeight: u(LINE_H), color: SUB_TEXT_COLOR }}
    >
      {previewText(last)}
    </p>
  )
}

/*
 * 이모티콘을 보낸 방(chats.jpg 5번 줄, 줄 윗변 T = 1000): 작은 그림 40 x 40 + "이모티콘을 보냈습니다."
 *   - 그림 상자 x 145..185, y T+62..T+102 / 글 잉크 x 198 부터, 줄중심 T+75.9(textfit) / 제목 잉크 T+22..T+47(다른 줄 제목과 같은 높이 26)
 *   - 이 줄의 높이를 56 으로 두면 묶음(제목 40 + 56)이 줄 칸의 가운데에 와서 제목 줄중심이 T+35.75 가 된다(잰 값 약 T+35.9).
 *     이 줄은 T+55.75 에서 시작 → 그림은 6.25 아래, 글은 1 아래(줄중심 T+76.25). 왜 글이 그림의 가운데보다 위인지는 미확인.
 */
const EMOTICON_LINE_H = 56

/**
 * 작은 그림은 화면 내용(content 표 'chats.emoticonThumbs' = 이모티콘 이름 → 그림, 기본값 content.ts EMOTICON_THUMBS)이다.
 * 편집은 광고 카드 시트의 "이모티콘 작은 그림 고치기"(adSheets.ts) — 이 그림은 채팅방 줄 안이라 누르면 방으로 들어간다.
 */
function EmoticonPreview({ name }: { name: string | undefined }) {
  const stored = useContent<unknown>(CHATS_EMOTICON_THUMBS_KEY, EMOTICON_THUMBS)
  const thumbs = stored === EMOTICON_THUMBS ? EMOTICON_THUMBS : sanitizeEmoticonThumbs(stored)
  // 제 칸만 본다(이름이 'constructor' 같은 글자여도 물려받은 값을 그림으로 쓰지 않게)
  const src = useImageSrc(name !== undefined && Object.hasOwn(thumbs, name) ? thumbs[name] || undefined : undefined)
  return (
    <div className="flex items-start" style={{ height: u(EMOTICON_LINE_H) }}>
      {/* 모르는 이름이면 그림 없이 자리만(줄 모양이 바뀌지 않게) */}
      <span className="mt-6.25 ml-2 size-40 shrink-0">{src && <img src={src} alt="" draggable={false} className="block size-40 object-cover" />}</span>
      <span className="mt-1 ml-11.5 min-w-0 truncate fs-25" style={{ lineHeight: u(LINE_H), color: SUB_TEXT_COLOR }}>
        {previewText({ kind: 'emoticon' })}
      </span>
    </div>
  )
}
