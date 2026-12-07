/**
 * 路68 电话位置指示（9.5.1，图 292，E.235 a)–c)），取 h = 160 mm（数字框高）。
 */
import {
  GbSvg, Latin, Poly, U, latinWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  PhoneIcon,
} from './icons'

const MM = 1 / 160
const HEIGHT = 250 * MM
// E.235：尖角水平长 87 mm，外廓平行内收 7 mm 为绿衬边，再内收 7 mm 为白边框。
const TIP = 87 * MM
const SLOPE = TIP / (HEIGHT / 2)
const DIAGONAL = Math.hypot(1, SLOPE)

interface Config extends Record<string, unknown> {
  direction: 'left' | 'right' | 'both'
  distance: number
  bothDistance: number
}

function silhouette(
  width: number, inset: number, left: boolean, right: boolean,
): Array<[number, number]> {
  const tipOffset = inset * DIAGONAL
  const shoulder = TIP + tipOffset - SLOPE * inset
  const start = left ? shoulder : inset
  const end = right ? width - shoulder : width - inset
  return [
    [start, inset], [end, inset],
    ...right ? [[width - tipOffset, HEIGHT / 2] as [number, number]] : [],
    [end, HEIGHT - inset], [start, HEIGHT - inset],
    ...left ? [[tipOffset, HEIGHT / 2] as [number, number]] : [],
  ]
}

function PhoneLocationSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  const both = config.direction === 'both'
  const left = config.direction !== 'right'
  const right = config.direction !== 'left'
  const width = (both ? 900 : 750) * MM
  const value = String(both ? config.bothDistance : config.distance)
  // E.235：数字框宽 310 mm；c) 未标窄段，图上数字框与 a) 左缘基本对齐。
  const start = (left ? 332 : 39) * MM
  const size = Math.min(0.86, 310 * MM / latinWidth(fonts.latin, value))
  const numberBottom = 190 * MM
  const handsetX = (left ? 300 : 451) * MM
  const pointedEnds = both ? [false, true] : [right]
  return <GbSvg width={width} height={HEIGHT} label={`电话位置指示 ${value} m`}>
    <Poly points={silhouette(width, 0, left, right)} fill={colors.plate} />
    <Poly points={silhouette(width, 7 * MM, left, right)} fill={colors.border} />
    <Poly points={silhouette(width, 14 * MM, left, right)} fill={colors.plate} />
    {pointedEnds.map(mirror => <g
      key={String(mirror)} transform={mirror ? `translate(${width * U} 0) scale(-1 1)` : undefined}
    >
      <Poly points={[
        [14 * MM * DIAGONAL, HEIGHT / 2], [TIP + 7 * MM, 21 * MM], [TIP + 61 * MM, 21 * MM],
        [74 * MM, HEIGHT / 2], [TIP + 61 * MM, HEIGHT - 21 * MM], [TIP + 7 * MM, HEIGHT - 21 * MM],
      ]} fill={colors.text} />
    </g>)}
    <g transform={`translate(${handsetX * U} 0) scale(${left ? '-0.75' : '0.75'} 1)`}>
      <PhoneIcon x={0} y={45 * MM} size={160 * MM} fill={colors.text} />
    </g>
    <Latin text={value} x={start} y={numberBottom - size} size={size} font={fonts.latin} />
    <Latin
      text="m" x={start + 320 * MM} y={numberBottom - 0.27} size={0.27} font={fonts.latin} reference="m"
    />
  </GbSvg>
}

export const phoneLocation: SpecDefinition<Config> = {
  template: 'gb-phone-location',
  label: '电话位置指示',
  category: 'facilities',
  gb: {
    code: '路68', figure: '图292 a)–c)', drawing: 'E.235 a)–c)', clause: '9.5.1',
  },
  keywords: ['紧急电话', '电话方向', '电话距离'],
  plate: 'green',
  defaults: {
    direction: 'left', distance: 400, bothDistance: 500,
  },
  fields: [
    {
      type: 'segmented',
      key: 'direction',
      label: '方向',
      options: [
        {
          value: 'left', label: '左',
        },
        {
          value: 'right', label: '右',
        },
        {
          value: 'both', label: '双向',
        },
      ],
    },
    {
      type: 'number',
      key: 'distance',
      label: '单向距离',
      min: 1,
      max: 9999,
      step: 1,
      unit: 'm',
      when: config => config.direction !== 'both',
    },
    {
      type: 'number',
      key: 'bothDistance',
      label: '双向距离',
      min: 1,
      max: 9999,
      step: 1,
      unit: 'm',
      when: config => config.direction === 'both',
    },
  ],
  Render: PhoneLocationSign,
  filenamePart: config => `${config.direction === 'both' ? config.bothDistance : config.distance}m_${config.direction}`,
}
