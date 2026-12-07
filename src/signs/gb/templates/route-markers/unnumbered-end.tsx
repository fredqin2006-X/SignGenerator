import {
  Board, GbSvg, hanWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  RoadNameBand, SYMBOL_WIDTH, roadNameField,
} from './_shared'
import {
  ExpresswaySymbol,
} from './icons'

/**
 * 路60 无编号的高速公路或城市快速路终点（9.4.3，图283，E.227）。
 * h 为路名字高。总高取印刷值 6h，竖链多出的 0.1h 从分带后净空扣除；
 * 公路图形居中，保留 2.7h 宽和 0.6h 下边距。
 */
const HEIGHT = 6
const NAME_GAP = 0.1
const NAME_MARGIN = 0.6
const SYMBOL_TOP = 2.4

interface Config extends Record<string, unknown> {
  roadName: string
}

function UnnumberedEndSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const width = Math.max(5.5, hanWidth(config.roadName, 1, NAME_GAP) + 2 * NAME_MARGIN)

  return <GbSvg width={width} height={HEIGHT} label={`${config.roadName}终点`}>
    <Board width={width} height={HEIGHT} />
    <RoadNameBand name={config.roadName} width={width} gap={NAME_GAP} fonts={fonts} />
    <ExpresswaySymbol x={(width - SYMBOL_WIDTH) / 2} y={SYMBOL_TOP} end />
  </GbSvg>
}

export const unnumberedEnd: SpecDefinition<Config> = {
  template: 'gb-unnumbered-end',
  label: '无编号的高速公路或城市快速路终点',
  category: 'route-markers',
  gb: {
    code: '路60',
    figure: '图283',
    drawing: 'E.227',
    clause: '9.4.3',
  },
  keywords: ['无编号终点', '快速路终点'],
  plate: 'green',
  defaults: {
    roadName: '水官高速',
  },
  fields: [roadNameField],
  Render: UnnumberedEndSign,
  filenamePart: config => config.roadName,
  summary: config => config.roadName,
}
