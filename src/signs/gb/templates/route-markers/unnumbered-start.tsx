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
 * 路56 无编号的高速公路或城市快速路起点（9.4.1，图279，E.223）。
 * h 为道路名称的字高。以印刷总尺寸 5.5h × 6h 为准：
 * 竖链合计 6.1h，保留 0.6h 下边距，把分带后净空收至 0.3h；
 * 图形水平尺寸链合计 5.6h，按图279居中。
 */
const HEIGHT = 6
const NAME_GAP = 0.1
const NAME_MARGIN = 0.6
const SYMBOL_TOP = 2.4

interface Config extends Record<string, unknown> {
  roadName: string
}

function UnnumberedStartSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const width = Math.max(5.5, hanWidth(config.roadName, 1, NAME_GAP) + 2 * NAME_MARGIN)

  return <GbSvg width={width} height={HEIGHT} label={`${config.roadName}起点`}>
    <Board width={width} height={HEIGHT} />
    <RoadNameBand name={config.roadName} width={width} gap={NAME_GAP} fonts={fonts} />
    <ExpresswaySymbol x={(width - SYMBOL_WIDTH) / 2} y={SYMBOL_TOP} />
  </GbSvg>
}

export const unnumberedStart: SpecDefinition<Config> = {
  template: 'gb-unnumbered-start',
  label: '无编号的高速公路或城市快速路起点',
  category: 'route-markers',
  gb: {
    code: '路56',
    figure: '图279',
    drawing: 'E.223',
    clause: '9.4.1',
  },
  keywords: ['无编号起点', '快速路起点'],
  plate: 'green',
  defaults: {
    roadName: '水官高速',
  },
  fields: [roadNameField],
  Render: UnnumberedStartSign,
  filenamePart: config => config.roadName,
  summary: config => config.roadName,
}
