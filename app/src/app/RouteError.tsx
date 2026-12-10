import { useRouteError } from 'react-router'

/**
 * 화면 하나가 깨져도 앱 전체가 죽지 않게, 오류 내용을 그 자리에 보여 준다.
 * 이 화면은 기준 자료가 없어 크기를 정한 값으로 둔다(단위 u: 여백 30, 글자 26/줄 36, 제목과 내용 사이 12).
 */
export function RouteError() {
  const error = useRouteError()
  const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error)
  return (
    <div className="p-30 fs-26 leading-36 text-red-700">
      <p className="font-bold">화면을 그리는 중 오류가 났습니다.</p>
      <pre className="mt-12 whitespace-pre-wrap break-all">{message}</pre>
    </div>
  )
}
