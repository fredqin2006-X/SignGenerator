import type {
  Sign,
} from '@/lib/types'
import {
  Board, GbArrow, Han, Latin, Rect, U, arrowOutline, latinWidth, polygonPath,
  type GbFonts,
} from '@/signs/gb/kit'
import {
  cleanExitRoute, routeSignWidth, splitExitNumber,
} from '@/signs/render'
import {
  RouteSignNode,
} from '@/signs/shared/route-signs/route-sign'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

// 表 3、C.1：取 h=60 cm，编号牌高 100 cm，双位高速编号牌宽 125 cm。
export const SHIELD_HEIGHT = 100 / 60
export const TWO_DIGIT_SHIELD = 125 / 60
export const PLACE_GAP = 0.2

export function measureRoute(sign: Sign, side: 'left' | 'right', fallback: string) {
  const kind = sign[`${side}RouteKind`]
  // 现有分派仅传 sign，工作区会将引用牌内容同步到这些旧字段。
  const raw = sign[`${side}Route`]
  const code = kind === 'urban-road' ? raw.trim() || fallback : cleanExitRoute(raw, fallback, kind)
  return {
    code,
    kind,
    provinceLabel: sign[`${side}RouteProvinceLabel`],
    threeDigitDescend: sign[`${side}RouteThreeDigitDescend`],
    width: routeSignWidth(code, SHIELD_HEIGHT, kind),
  }
}

export function LegacyShield({
  route, x, y, fonts,
}: { route: ReturnType<typeof measureRoute>; x: number; y: number; fonts: GbFonts }) {
  return <RouteSignNode
    {...route}
    x={x * U} y={y * U} width={route.width * U} height={SHIELD_HEIGHT * U}
    fontChinese={fonts.han} fontLatin={fonts.latin}
  />
}

// E.200 / E.213：方位框边长 1h，框内反色字按图推定为 0.8h。
export function DirectionBox({
  text, x, y, fonts,
}: { text: string; x: number; y: number; fonts: GbFonts }) {
  const colors = useSignColors()
  return <g>
    <Rect x={x} y={y} width={1} height={1} fill={colors.text} />
    <Han text={text} x={x + 0.5} y={y + 0.1} size={0.8} anchor="middle"
      fill={colors.plate} font={fonts.han} />
  </g>
}

// E.207：按 h=60 cm 换算，附着牌 235×100 cm，椭圆 130×80 cm；
// 两三位字母后缀（如 133A-B）用 300 cm 宽版、椭圆 195 cm；单个字母仍用短椭圆（图 270）。
// 字母字高 30 cm，与数字底对齐。
const CM = 1 / 60
const EXIT_FRAME_SCALE = 30 * CM
export const EXIT_PLAQUE_SPACE = 100 * CM + 0.05
export function ExitPlaque({
  number, right, fonts,
}: { number: string; right: number; fonts: GbFonts }) {
  const colors = useSignColors()
  const {
    digits, suffix,
  } = splitExitNumber(number)
  const height = 100 * CM
  const digitHeight = 50 * CM
  const suffixHeight = 30 * CM
  const gap = suffix ? 3 * CM : 0
  const digitWidth = latinWidth(fonts.latin, digits, digitHeight)
  const suffixWidth = suffix ? latinWidth(fonts.latin, suffix, suffixHeight, {
    reference: 'AB',
  }) : 0
  const contentWidth = digitWidth + gap + suffixWidth
  const ovalWidth = Math.max((suffix.length > 1 ? 195 : 130) * CM, contentWidth + 30 * CM)
  const ovalLeft = 93 * CM
  const width = ovalLeft + ovalWidth + 12 * CM
  const x = right - width
  const center = x + ovalLeft + ovalWidth / 2
  const start = center - contentWidth / 2
  const bottom = (height + digitHeight) / 2
  return <g aria-label={`出口 ${digits}${suffix}`}>
    <g transform={`translate(${x * U} 0) scale(${EXIT_FRAME_SCALE})`}>
      <Board width={width / EXIT_FRAME_SCALE} height={height / EXIT_FRAME_SCALE} />
    </g>
    <ellipse cx={center * U} cy={height * U / 2}
      rx={ovalWidth * U / 2} ry={40 * CM * U} fill={colors.text} />
    <Han text="出口" x={x + 15 * CM} y={35 * CM} size={30 * CM} gap={8 * CM}
      font={fonts.han} />
    <Latin text={digits} x={start} y={bottom - digitHeight} size={digitHeight}
      font={fonts.latin} fill={colors.plate} />
    {suffix && <Latin text={suffix} x={start + digitWidth + gap} y={bottom - suffixHeight}
      size={suffixHeight} reference="AB" font={fonts.latin} fill={colors.plate} />}
  </g>
}

// E.216–E.218 未标弯曲半径。采用竖直起笔、与 E.166 箭头杆相切的贝塞尔曲线。
export function CurvedBranch({
  x, bottom, tipX, tipY, a, fill,
}: {
  x: number; bottom: number; tipX: number; tipY: number; a: number; fill?: string
}) {
  const colors = useSignColors()
  const color = fill ?? colors.text
  const rotation = tipX < x ? -65 : 65
  const radians = rotation * Math.PI / 180
  const tailX = tipX - 1.2 * a * Math.sin(radians)
  const tailY = tipY + 1.2 * a * Math.cos(radians)
  const control = Math.abs(tailX - x) * 0.45
  const d = `M${x} ${bottom - 0.14 * a} C${x} ${tailY + control}, `
    + `${tailX - control * Math.sin(radians)} ${tailY + control * Math.cos(radians)}, `
    + `${tailX} ${tailY}`
  return <g>
    <path d={d} transform={`scale(${U})`} fill="none" stroke={color} strokeWidth={0.28 * a}
      strokeLinecap="square" />
    <path
      d={polygonPath(arrowOutline(0.2).map(([px, py]) => [px * a, py * a]))}
      transform={`translate(${tipX * U} ${tipY * U}) rotate(${rotation})`}
      fill={color}
    />
  </g>
}

export function ExitTurn({
  x, bottom, left = false, yellow = false,
}: { x: number; bottom: number; left?: boolean; yellow?: boolean }) {
  const colors = useSignColors()
  const direction = left ? -1 : 1
  return <g>
    {yellow && <Rect x={x - 0.95} y={bottom - 1.75} width={1.9} height={1.9}
      fill={colors.resolve('yellow')} />}
    <CurvedBranch x={x - direction * 0.34} bottom={bottom}
      tipX={x + direction * 0.74} tipY={bottom - 1.31} a={0.76}
      fill={yellow ? colors.resolve('black') : undefined} />
  </g>
}

// E.213 c)：45° 斜箭头的外接框为 1h×1h，尖端在方框右上角。
export function DiagonalArrow({
  x, y, left = false,
}: { x: number; y: number; left?: boolean }) {
  return <GbArrow x={x + (left ? -0.5 : 0.5)} y={y}
    a={1} shaft={Math.SQRT2 - 1.14} direction={left ? 'up-left' : 'up-right'} />
}
