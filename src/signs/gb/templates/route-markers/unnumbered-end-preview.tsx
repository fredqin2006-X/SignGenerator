import {
  Board, GbSvg, hanWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  PreviewDistance, RoadNameBand, SYMBOL_HEIGHT, previewDistanceField, roadNameField,
  type PreviewDistanceValue,
} from './_shared'
import {
  ExpresswaySymbol,
} from './icons'

/**
 * 路58 无编号的高速公路或城市快速路终点预告（9.4.2，图281 a–c，E.225 a/b）。
 * h 为路名字高。以印刷 6.7h × 6h 为基准；上横链 6.8h 对称收至 6.7h，
 * 竖链 6.1h 在白区下方收 0.1h，保留 0.6h 下边距。白底绿字按正文彩色图。
 */
const HEIGHT = 6
const NAME_GAP = 0.2
const NAME_MARGIN = 1.05
const SYMBOL_TOP = 2.4
const SYMBOL_BOTTOM = SYMBOL_TOP + SYMBOL_HEIGHT

interface Config extends Record<string, unknown> {
  roadName: string
  distance: PreviewDistanceValue
}

function UnnumberedEndPreviewSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const width = Math.max(6.7, hanWidth(config.roadName, 1, NAME_GAP) + 2 * NAME_MARGIN)
  const sideMargin = config.distance === '500m' ? 0.6 : 0.8

  return <GbSvg width={width} height={HEIGHT} label={`${config.roadName}终点预告 ${config.distance}`}>
    <Board width={width} height={HEIGHT} />
    <RoadNameBand name={config.roadName} width={width} gap={NAME_GAP} fonts={fonts} />
    <ExpresswaySymbol x={sideMargin} y={SYMBOL_TOP} end />
    <PreviewDistance
      value={config.distance} right={width - sideMargin} bottom={SYMBOL_BOTTOM} fonts={fonts}
    />
  </GbSvg>
}

export const unnumberedEndPreview: SpecDefinition<Config> = {
  template: 'gb-unnumbered-end-preview',
  label: '无编号的高速公路或城市快速路终点预告',
  category: 'route-markers',
  gb: {
    code: '路58',
    figure: '图281',
    drawing: 'E.225',
    clause: '9.4.2',
  },
  keywords: ['无编号终点预告', '快速路终点预告'],
  plate: 'green',
  defaults: {
    roadName: '水官高速',
    distance: '2km',
  },
  fields: [roadNameField, previewDistanceField],
  Render: UnnumberedEndPreviewSign,
  filenamePart: config => `${config.roadName}_${config.distance}`,
  summary: config => `${config.roadName} · ${config.distance}`,
}
