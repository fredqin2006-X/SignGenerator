import {
  Board, GbSvg, Han, Rect, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  JunctionArrow,
} from './_shared'

/**
 * 路27 方向标志（8.6.4，图 241～242，制作图例 E.190），以方向字高为 h。
 * E.190：版面为 2h 方形，汉字到白框内沿为 0.3h。图 242 为白底蓝字。
 * 两图均无箭头；组合箭头是扩展版式，按 E.166 与 E.190 边距推定。
 */
const HEIGHT = 2
const DIRECTIONS = ['东', '南', '西', '北'] as const
const ARROWS = [
  {
    value: 'none', label: '无（国标图示）',
  },
  {
    value: 'up', label: '向上',
  },
  {
    value: 'left', label: '向左',
  },
  {
    value: 'right', label: '向右',
  },
] as const

interface Config extends Record<string, unknown> {
  direction: typeof DIRECTIONS[number]
  placement: 'outside' | 'inside'
  arrow: typeof ARROWS[number]['value']
}

function DirectionSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  const inside = config.placement === 'inside'
  const arrow = config.arrow
  const width = arrow === 'none' ? HEIGHT : 3.9
  const fill = inside ? colors.plate : colors.text
  const textX = arrow === 'right' ? 1 : width - 1
  return <GbSvg width={width} height={HEIGHT} label={`方向 ${config.direction}`}>
    <Board width={width} height={HEIGHT} />
    {inside && <Rect
      x={0.1} y={0.1} width={width - 0.2} height={HEIGHT - 0.2} radius={0.3}
      fill={colors.border}
    />}
    <Han text={config.direction} x={textX} y={0.5} anchor="middle" font={fonts.han} fill={fill} />
    {arrow !== 'none' && <JunctionArrow
      x={arrow === 'right' ? width - 0.5 : arrow === 'up' ? 1.15 : 0.5}
      y={arrow === 'up' ? 0.4 : 1}
      size={0.8} direction={arrow} fill={fill}
    />}
  </GbSvg>
}

export const direction: SpecDefinition<Config> = {
  template: 'gb-direction',
  label: '方向标志',
  category: 'names',
  gb: {
    code: '路27', figure: '图241～242', drawing: 'E.190', clause: '8.6.4',
  },
  keywords: ['东南西北', '方位', '路线方向'],
  plate: 'blue',
  defaults: {
    direction: '西', placement: 'outside', arrow: 'none',
  },
  fields: [
    {
      type: 'segmented',
      key: 'direction',
      label: '方向',
      options: DIRECTIONS.map(value => ({
        value, label: value,
      })),
    },
    {
      type: 'segmented',
      key: 'placement',
      label: '设置位置',
      options: [
        {
          value: 'outside', label: '版面外',
        },
        {
          value: 'inside', label: '版面内',
        },
      ],
    },
    {
      type: 'select', key: 'arrow', label: '组合箭头（扩展）', options: ARROWS,
    },
  ],
  Render: DirectionSign,
  summary: config => config.direction,
}
