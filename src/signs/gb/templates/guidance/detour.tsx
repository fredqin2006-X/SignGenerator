import {
  GbArrow, GbSvg, Latin, Poly, Rect, U, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

/** 路24（8.6.1，图237、238）。本地 E.187b 实为路23，以下尺寸按图237比例推定。 */
const WIDTH = 12
const HEIGHT = 7.4
const STREET = 1.22
type Layout = 'upper-left' | 'lower-left' | 'straight'

interface DetourRoute {
  points: number[][]
  tip: [number, number]
  badge: [number, number]
}

const ROUTES: Record<Layout, DetourRoute> = {
  'upper-left': {
    points: [[3.15, 6.7], [3.15, 6], [8.5, 6], [8.5, 1.4], [1.85, 1.4]],
    tip: [1.05, 1.4], badge: [3.1, 3.6],
  },
  'lower-left': {
    points: [[3.15, 6.55], [3.15, 1.4], [8.5, 1.4], [8.5, 5.45], [1.85, 5.45]],
    tip: [1.05, 5.45], badge: [1.95, 6.45],
  },
  straight: {
    points: [[3.15, 6.55], [3.15, 5.8], [8.12, 5.8], [8.12, 1.75], [3.15, 1.75], [3.15, 1.18]],
    tip: [3.15, 0.4], badge: [3.15, 3.6],
  },
}

interface Config extends Record<string, unknown> {
  layout: Layout
  clearance: number
}

function DetourSign({
  config,
}: SpecSignProps<Config>) {
  const {
    resolve, plate,
  } = useSignColors()
  const {
    latin,
  } = useGbFonts()
  const white = resolve('white')
  const black = resolve('black')
  const red = resolve('red')
  const route = ROUTES[config.layout]
  const straight = config.layout === 'straight'
  const lowerStreetY = straight ? 5.05 : config.layout === 'lower-left' ? 4.84 : 5.33
  const [x, y] = route.badge
  return <GbSvg width={WIDTH} height={HEIGHT} label="绕行">
    <Rect x={0} y={0} width={WIDTH} height={HEIGHT} radius={0.65} fill={plate} />
    {/* 图237：白色道路穿过蓝色街区，边缘开放。 */}
    <Rect x={0} y={straight ? 1 : 0.8} width={WIDTH} height={STREET} fill={white} />
    <Rect x={0} y={lowerStreetY} width={WIDTH} height={STREET} fill={white} />
    <Rect x={2.52} y={0} width={STREET} height={HEIGHT} fill={white} />
    <Rect x={7.9} y={1.5} width={STREET} height={4.6} fill={white} />
    <polyline
      points={route.points.map(([px, py]) => `${px * U},${py * U}`).join(' ')}
      fill="none" stroke={black} strokeWidth={0.46 * U}
    />
    <GbArrow x={route.tip[0]} y={route.tip[1]} a={0.78} direction={straight ? 'up' : 'left'} shaft={0.5} fill={black} />
    <circle cx={x * U} cy={y * U} r={0.88 * U} fill={white} />
    <circle cx={x * U} cy={y * U} r={0.74 * U} fill="none" stroke={red} strokeWidth={0.15 * U} />
    {straight ? <>
      <Poly points={[[x - 0.2, y - 0.62], [x + 0.2, y - 0.62], [x, y - 0.42]]} fill={black} />
      <Latin
        text={`${config.clearance} m`} x={x} y={y - 0.18} size={0.34}
        anchor="middle" font={latin} fill={black}
      />
      <Poly points={[[x - 0.2, y + 0.62], [x + 0.2, y + 0.62], [x, y + 0.42]]} fill={black} />
    </> : <>
      <Poly
        points={[
          [x - 0.51, y - 0.24], [x - 0.2, y - 0.52], [x - 0.2, y - 0.35], [x + 0.31, y - 0.35],
          [x + 0.42, y - 0.16], [x + 0.42, y + 0.43], [x + 0.2, y + 0.43], [x + 0.2, y - 0.12],
          [x - 0.2, y - 0.12], [x - 0.2, y + 0.03],
        ]}
        fill={black}
      />
      <path d={`M${(x - 0.53) * U} ${(y - 0.53) * U}l${1.06 * U} ${1.06 * U}`} stroke={red} strokeWidth={0.13 * U} />
    </>}
  </GbSvg>
}

export const detour: SpecDefinition<Config> = {
  template: 'gb-detour',
  label: '绕行',
  category: 'intersection',
  gb: {
    code: '路24', figure: '图237、238', clause: '8.6.1',
  },
  keywords: ['绕行', '禁止左转', '限高'],
  plate: 'blue',
  defaults: {
    layout: 'upper-left', clearance: 4,
  },
  fields: [
    {
      type: 'select',
      key: 'layout',
      label: '绕行图示',
      options: [
        {
          value: 'upper-left', label: '图237a：上方道路左转',
        },
        {
          value: 'lower-left', label: '图237b：下方道路左转',
        },
        {
          value: 'straight', label: '图237c：限高绕行',
        },
      ],
    },
    {
      type: 'number', key: 'clearance', label: '限制高度', min: 1, max: 9, step: 0.1, unit: 'm',
      when: config => config.layout === 'straight',
    },
  ],
  Render: DetourSign,
}
