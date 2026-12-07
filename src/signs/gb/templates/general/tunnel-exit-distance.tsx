import {
  useId,
} from 'react'

import {
  Board, Distance, FRAME_INSET, GbSvg, Han, Rect, U, distanceWidth, hanWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  TunnelIcon,
} from './icons'

/**
 * 路26 隧道出口距离（8.6.3，图 240a)～f)，制作图例 E.189），以数字字高为 h。
 * 横式网格标成 0.16h，但总高 1.6h 实跨 8 格；按印刷总高校准，
 * 外宽约 22 格、图符 10×6 格。竖式总高 2.8h，宽高格数比约 16:20。
 * 两式未印总宽，按上述比例推定宽和图符尺寸。
 */
const HORIZONTAL_HEIGHT = 1.6
const HORIZONTAL_WIDTH = 4.36
const VERTICAL_HEIGHT = 2.8
const VERTICAL_WIDTH = 2.24
const NAME_HEIGHT = 0.6

interface Config extends Record<string, unknown> {
  layout: 'horizontal' | 'vertical'
  curve: 'left' | 'straight' | 'right'
  distance: number
  exitName: string
}

function TunnelExitDistanceSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  const clipId = useId()
  const vertical = config.layout === 'vertical'
  const value = String(config.distance)
  const hasName = Boolean(config.exitName)
  const symbolWidth = vertical ? VERTICAL_WIDTH - 2 * FRAME_INSET : 2
  const symbolHeight = vertical ? 1.1 : 1.2
  const distanceSize = 1
  const distanceLeft = vertical ? FRAME_INSET + 0.06 : FRAME_INSET + symbolWidth + 0.16
  const distanceTop = vertical ? 1.55 : 0.3
  const baseWidth = vertical ? VERTICAL_WIDTH : HORIZONTAL_WIDTH
  const width = Math.max(
    baseWidth,
    distanceLeft + distanceWidth(fonts.latin, value, 'km', distanceSize) + FRAME_INSET + 0.06,
    hasName ? hanWidth(config.exitName, NAME_HEIGHT) + 2 * (FRAME_INSET + 0.2) : 0,
  )
  const baseHeight = vertical ? VERTICAL_HEIGHT : HORIZONTAL_HEIGHT
  // 图 240 无出口名称，可选名称独立加在白底区下方（推定）。
  const height = baseHeight + (hasName ? 0.9 : 0)
  const symbolX = vertical ? (width - symbolWidth) / 2 : FRAME_INSET
  const symbolY = vertical ? FRAME_INSET : (baseHeight - symbolHeight) / 2

  return <GbSvg width={width} height={height} label={`隧道出口 ${value} km ${config.exitName}`}>
    <Board width={width} height={height} />
    <defs>
      <clipPath id={clipId}>
        <rect
          x={FRAME_INSET * U} y={FRAME_INSET * U} rx={0.2 * U}
          width={(width - 2 * FRAME_INSET) * U} height={(height - 2 * FRAME_INSET) * U}
        />
      </clipPath>
    </defs>
    <Rect
      x={FRAME_INSET} y={FRAME_INSET} radius={0.2}
      width={width - 2 * FRAME_INSET} height={height - 2 * FRAME_INSET} fill={colors.border}
    />
    <g clipPath={`url(#${clipId})`}>
      <Rect
        x={symbolX} y={symbolY} width={symbolWidth} height={symbolHeight} fill={colors.plate}
      />
      <TunnelIcon
        x={symbolX} y={symbolY} width={symbolWidth} height={symbolHeight} curve={config.curve}
      />
    </g>
    <Distance
      value={value} unit="km" x={vertical ? width / 2 : distanceLeft} y={distanceTop}
      anchor={vertical ? 'middle' : 'start'} size={distanceSize}
      font={fonts.latin} fill={colors.plate}
    />
    {hasName && <Han
      text={config.exitName} x={width / 2} y={baseHeight} size={NAME_HEIGHT}
      anchor="middle" font={fonts.han} fill={colors.plate}
    />}
  </GbSvg>
}

export const tunnelExitDistance: SpecDefinition<Config> = {
  template: 'gb-tunnel-exit-distance',
  label: '隧道出口距离',
  category: 'distance',
  gb: {
    code: '路26', figure: '图240', drawing: 'E.189', clause: '8.6.3',
  },
  keywords: ['隧道', '出口', '公里'],
  plate: 'blue',
  defaults: {
    layout: 'horizontal', curve: 'right', distance: 2, exitName: '',
  },
  fields: [
    {
      type: 'segmented',
      key: 'layout',
      label: '版式',
      options: [
        {
          value: 'horizontal', label: '横式（顶部）',
        },
        {
          value: 'vertical', label: '竖式（侧壁）',
        },
      ],
    },
    {
      type: 'segmented',
      key: 'curve',
      label: '隧道线形',
      options: [
        {
          value: 'left', label: '左弯',
        },
        {
          value: 'straight', label: '直行',
        },
        {
          value: 'right', label: '右弯',
        },
      ],
    },
    {
      type: 'number', key: 'distance', label: '距隧道出口', min: 1, max: 3, step: 1, unit: 'km',
    },
    {
      type: 'text', key: 'exitName', label: '出口名称（扩展）', max: 12, allowEmpty: true,
    },
  ],
  Render: TunnelExitDistanceSign,
  summary: config => `${config.distance} km${config.exitName ? ` · ${config.exitName}` : ''}`,
}
