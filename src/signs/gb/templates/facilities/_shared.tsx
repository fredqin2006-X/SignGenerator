import {
  Poly, U, distanceWidth,
} from '@/signs/gb/kit'
import type {
  GbFonts,
} from '@/signs/gb/kit'
import type {
  FieldSpec,
} from '@/signs/gb/types'

export const AREA_HEIGHT = 5
export const AREA_GAP = 0.2
export const AREA_MARGIN = 0.6

export type AreaMode = 'distance' | 'reference' | 'entrance'
export type AreaDirection = 'up-left' | 'up-right'

export const areaModeField: FieldSpec = {
  type: 'segmented',
  key: 'mode',
  label: '设置位置',
  options: [
    {
      value: 'distance', label: '距离预告',
    },
    {
      value: 'reference', label: '基准点',
    },
    {
      value: 'entrance', label: '入口',
    },
  ],
}

export const areaDirectionField: FieldSpec = {
  type: 'segmented',
  key: 'direction',
  label: '入口方向',
  when: config => config.mode !== 'distance',
  options: [
    {
      value: 'up-right', label: '右上',
    },
    {
      value: 'up-left', label: '左上',
    },
  ],
}

export const distanceUnitOptions = [
  {
    value: 'km', label: 'km',
  },
  {
    value: 'm', label: 'm',
  },
]

export function formatDistance(value: number) {
  return Number(value.toFixed(1)).toString()
}

export function distanceSize(font: GbFonts['latin'], value: string, unit: string, width: number, max = 1) {
  return Math.min(max, width / distanceWidth(font, value, unit, 1))
}

/** 反白上区与 Board 白边相接，沿用其内侧圆角。 */
export function UpperPanel({
  width, bottom, fill,
}: { width: number; bottom: number; fill: string }) {
  // 轻微盖住边框内缘，避免相邻图层抗锯齿后露出底色。
  const left = 0.19 * U
  const corner = 0.2 * U
  const right = (width - 0.19) * U
  return <path
    d={`M${left} ${bottom * U}V${left + corner}Q${left} ${left} ${left + corner} ${left}`
      + `H${right - corner}Q${right} ${left} ${right} ${left + corner}V${bottom * U}Z`}
    fill={fill}
  />
}

/** E.242、E.243：斜箭头占 1h 方格，箭尖在格子上角。 */
export function AreaArrow({
  center, top, direction,
}: { center: number; top: number; direction: AreaDirection }) {
  const mirror = direction === 'up-right' ? 1 : -1
  const points: Array<[number, number]> = [
    [0.5, 0], [0.46, 0.63], [0.22, 0.87], [0.24, 0.48],
    [-0.28, 1], [-0.5, 0.78], [0.02, 0.26], [-0.37, 0.28], [-0.13, 0.04],
  ]
  return <Poly points={points.map(([x, y]) => [center + x * mirror, top + y])} />
}
