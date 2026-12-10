import { useSearchParams } from 'react-router'

/*
 * 글자 크기 맞춤용 화면(개발 전용). tools/textfit.mjs 가 사용한다.
 *   /dev/type?text=<문자열>&weights=400,500,600,700&size=40&font=<font-family>&ls=<em>
 * 같은 문자열을 굵기별로 한 줄씩(줄마다 120u 칸) 검정 글씨로 그린다.
 */
export function TypeLab() {
  const [params] = useSearchParams()
  const text = params.get('text') ?? '가나다 ABC 123'
  const weights = (params.get('weights') ?? '400,500,600,700').split(',').map(Number)
  const size = Number(params.get('size') ?? 40)
  const font = params.get('font')
  const spacing = params.get('ls') ?? '0'
  return (
    <div className="absolute inset-0 bg-white text-black" style={{ fontFamily: font ?? undefined, letterSpacing: `${spacing}em` }}>
      {weights.map((weight) => (
        <div
          key={weight}
          className="h-120 overflow-hidden pl-10 leading-120 whitespace-nowrap"
          style={{ fontWeight: weight, fontSize: `calc(var(--spacing) * ${size})` }}
        >
          {text}
        </div>
      ))}
    </div>
  )
}
