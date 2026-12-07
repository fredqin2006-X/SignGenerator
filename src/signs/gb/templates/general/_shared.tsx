import {
  Board, FRAME_INSET, GbSvg, Han, Poly, U, hanWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  FieldSpec,
} from '@/signs/gb/types'

export const ROAD_PLATE_FIELD: FieldSpec = {
  type: 'segmented',
  key: 'plate',
  label: '底色',
  options: [
    {
      value: 'blue', label: '一般道路（蓝）',
    },
    {
      value: 'green', label: '高速公路（绿）',
    },
  ],
}

// E.172 / E.175：字距 0.2h，框内边距 0.3h，以当前模板的汉字字高为 h。
const NAME_GAP = 0.2
const NAME_INSET = FRAME_INSET + 0.3
const NAME_HEIGHT = 2

export function NameBoard({
  text, label,
}: { text: string; label: string }) {
  const fonts = useGbFonts()
  const width = hanWidth(text, 1, NAME_GAP) + 2 * NAME_INSET
  return <GbSvg width={width} height={NAME_HEIGHT} label={`${label} ${text}`}>
    <Board width={width} height={NAME_HEIGHT} />
    <Han text={text} x={NAME_INSET} y={NAME_INSET} gap={NAME_GAP} font={fonts.han} />
  </GbSvg>
}

const TURN = {
  up: 0,
  left: 270,
  right: 90,
}

// E.169 / E.170：箭头尖角 81°、杆宽 0.28h，倒刺后缘与前缘平行。
export function JunctionArrow({
  x, y, direction = 'up', size = 1, fill,
}: { x: number; y: number; direction?: keyof typeof TURN; size?: number; fill?: string }) {
  const shoulder = 0.5 / Math.tan(40.5 * Math.PI / 180)
  const notch = 1 - 0.36 * shoulder / 0.5
  return <g transform={`translate(${x * U} ${y * U}) rotate(${TURN[direction]}) scale(${size})`}>
    <Poly points={[
      [0, 0], [0.5, shoulder], [0.5, 1], [0.14, notch], [0.14, 1.5],
      [-0.14, 1.5], [-0.14, notch], [-0.5, 1], [-0.5, shoulder],
    ]} fill={fill} />
  </g>
}
