import {
  Poly, U,
} from '@/signs/gb/kit'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

/**
 * E.222–E.227：公路图形框为 2.7h × 3h。车道、桥面和桥墩的细部
 * 未标尺寸，按制作图比例推定；红斜杠从框的左下贯穿到右上。
 */
export function ExpresswaySymbol({
  x, y, end = false,
}: { x: number; y: number; end?: boolean }) {
  const {
    text, resolve,
  } = useSignColors()

  return <g transform={`translate(${x * U} ${y * U})`} aria-hidden>
    <path
      d="M111 0H126V103H93ZM144 0H159L177 103H144ZM89 127H126V300H56ZM144 127H181L214 300H144Z"
      fill={text}
    />
    <path d="M21 109H249V121H226V132H214V121H56V132H44V121H21Z" fill={text} />
    {end && <Poly
      points={[[0, 3], [0.28, 3], [2.7, 0], [2.42, 0]]}
      fill={resolve('red')}
    />}
  </g>
}
