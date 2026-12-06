import {
  useSignColors,
} from '../../../generators/sign-colors'
import {
  U,
} from '../../kit'

type Point = [number, number]

// E.192、E.229、E.230 的轮廓为下部削角形，圆角半径未标注，按制作图推定。
function outline(
  width: number, height: number, cutX: number, cutY: number, radius: number, inset: number,
) {
  const slope = cutY / cutX
  const shift = inset * Math.hypot(1, slope)
  const shoulder = height - cutY + slope * inset - shift
  const foot = cutX + (shift - inset) / slope
  const far = width - inset
  const base = height - inset
  const r = radius - inset
  const corners: Point[] = [
    [inset, inset], [far, inset], [far, shoulder],
    [width - foot, base], [foot, base], [inset, shoulder],
  ]
  function toward([x, y]: Point, [toX, toY]: Point) {
    const length = Math.hypot(toX - x, toY - y)
    return [x + (toX - x) * r / length, y + (toY - y) * r / length].join(' ')
  }
  return corners.map((corner, index) => {
    const previous = corners[(index + 5) % 6]
    const next = corners[(index + 1) % 6]
    return `${index ? 'L' : 'M'}${toward(corner, previous)}Q${corner.join(' ')} ${toward(corner, next)}`
  }).join('') + 'Z'
}

export function PostFrame({
  width, height, cutX, cutY, rim, radius,
}: {
  width: number; height: number; cutX: number; cutY: number; rim: number; radius: number
}) {
  const {
    plate, border,
  } = useSignColors()
  return <g transform={`scale(${U})`}>
    <path d={outline(width, height, cutX, cutY, radius, 0)} fill={plate} />
    <path
      d={outline(width, height, cutX, cutY, radius, rim * 1.5)}
      fill="none" stroke={border} strokeWidth={rim}
    />
  </g>
}

// E.229、E.230：以 20 cm 为 h，衬边及白边框均为 2 cm。
export const EXPRESSWAY_POST_CM = 1 / 20
export const EXPRESSWAY_POST_WIDTH = 70 * EXPRESSWAY_POST_CM
export const EXPRESSWAY_POST_HEIGHT = 48 * EXPRESSWAY_POST_CM

export function ExpresswayPostFrame() {
  const cm = EXPRESSWAY_POST_CM
  return <PostFrame
    width={EXPRESSWAY_POST_WIDTH} height={EXPRESSWAY_POST_HEIGHT}
    cutX={19 * cm} cutY={16 * cm} rim={2 * cm} radius={8 * cm}
  />
}
