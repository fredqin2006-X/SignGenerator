import {
  Distance, GbArrow, Han, Poly, Rect, distanceWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  FieldSpec,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

export type Cardinal = '东' | '南' | '西' | '北'
export type EntranceDirection = 'up' | 'left' | 'right'

export const cardinalField: FieldSpec = {
  type: 'segmented',
  key: 'cardinal',
  label: '道路方位',
  options: ['东', '南', '西', '北'].map(value => ({
    value, label: value,
  })),
}

export const entranceFields: FieldSpec[] = [
  {
    type: 'segmented',
    key: 'direction',
    label: '入口指引',
    options: [
      {
        value: 'up', label: '直行预告',
      },
      {
        value: 'left', label: '左转入口',
      },
      {
        value: 'right', label: '右转入口',
      },
    ],
  },
  {
    type: 'number',
    key: 'distance',
    label: '入口距离',
    min: 1,
    max: 9999,
    step: 1,
    unit: 'm',
    when: config => config.direction === 'up',
  },
]

export function CardinalBox({
  x, y, text,
}: { x: number; y: number; text: Cardinal }) {
  const {
    han,
  } = useGbFonts()
  const {
    plate,
  } = useSignColors()
  return <>
    <Rect x={x} y={y} width={1} height={1} radius={0.06} />
    <Han text={text} x={x + 0.5} y={y + 0.1} size={0.8} anchor="middle" font={han} fill={plate} />
  </>
}

export function entranceRowWidth(fonts: ReturnType<typeof useGbFonts>, distance: number) {
  return Math.max(6, 1.5 + 0.2 + distanceWidth(fonts.latin, String(distance), 'm') + 0.3 + 1 + 0.8)
}

/** E.195 / E.197：底行入口两字高 0.7h，横箭头长 2.5h，直行箭头高 1.2h。 */
export function EntranceRow({
  width, y, direction, distance,
}: {
  width: number
  y: number
  direction: EntranceDirection
  distance: number
}) {
  const fonts = useGbFonts()
  if (direction === 'up') {
    const value = String(distance)
    const textWidth = distanceWidth(fonts.latin, value, 'm')
    const x = (width - (3 + textWidth)) / 2
    const tipX = x + 2.5 + textWidth
    const tipY = y + 0.3
    // E.195a / E.197a 的直行箭头杆宽为 0.4h，与工具包的通用 0.28a 箭杆不同。
    return <>
      <Han text="入口" x={x} y={y + 0.65} size={0.7} font={fonts.han} />
      <Distance value={value} unit="m" x={x + 1.7} y={y + 0.35} font={fonts.latin} />
      <Poly points={[
        [tipX, tipY], [tipX + 0.5, tipY + 0.54], [tipX + 0.5, tipY + 0.92],
        [tipX + 0.2, tipY + 0.62], [tipX + 0.2, tipY + 1.2], [tipX - 0.2, tipY + 1.2],
        [tipX - 0.2, tipY + 0.62], [tipX - 0.5, tipY + 0.92], [tipX - 0.5, tipY + 0.54],
      ]} />
    </>
  }

  const x = (width - 4.8) / 2
  const left = direction === 'left'
  return <>
    <Han text="入口" x={left ? x : x + 3.3} y={y + 0.5} size={0.7} font={fonts.han} />
    <GbArrow x={left ? x + 2.3 : x + 2.5} y={y + 0.85} a={1} direction={direction} shaft={1.5} />
  </>
}
