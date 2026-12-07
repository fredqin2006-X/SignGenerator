import {
  Board, EXPRESSWAY_SHIELD_HEIGHT, GbSvg, Shield, findRoute, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  PreviewDistance, SYMBOL_HEIGHT, expresswayRouteField, previewDistanceField,
  type PreviewDistanceValue,
} from './_shared'
import {
  ExpresswaySymbol,
} from './icons'

/**
 * 路57 终点预告（9.4.2，图280 a–c，E.224 a/b）。
 * 取 h = 60 cm，编号牌高 100 cm。底部尺寸链：km 用 a 图，m 用 b 图。
 */
const WIDTH = 6.7
const SHIELD_TOP = 0.2 + 0.4
const SYMBOL_TOP = SHIELD_TOP + EXPRESSWAY_SHIELD_HEIGHT + 0.8
const SYMBOL_BOTTOM = SYMBOL_TOP + SYMBOL_HEIGHT
const HEIGHT = SYMBOL_BOTTOM + 0.6

interface Config extends Record<string, unknown> {
  route: string
  distance: PreviewDistanceValue
}

function ExpresswayEndPreviewSign({
  config, roadSignList,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const route = findRoute(roadSignList, config.route)
  const sideMargin = config.distance === '500m' ? 0.6 : 0.8

  return <GbSvg width={WIDTH} height={HEIGHT} label={`高速公路终点预告 ${config.distance}`}>
    <Board width={WIDTH} height={HEIGHT} />
    {route && <Shield
      sign={route} roadSignList={roadSignList} fonts={fonts}
      x={WIDTH / 2} y={SHIELD_TOP} height={EXPRESSWAY_SHIELD_HEIGHT} anchor="middle"
    />}
    <ExpresswaySymbol x={sideMargin} y={SYMBOL_TOP} end />
    <PreviewDistance
      value={config.distance} right={WIDTH - sideMargin} bottom={SYMBOL_BOTTOM} fonts={fonts}
    />
  </GbSvg>
}

export const expresswayEndPreview: SpecDefinition<Config> = {
  template: 'gb-expressway-end-preview',
  label: '终点预告',
  category: 'route-markers',
  gb: {
    code: '路57',
    figure: '图280',
    drawing: 'E.224',
    clause: '9.4.2',
  },
  keywords: ['高速公路终点预告', '500 m', '2 km', '1 km'],
  plate: 'green',
  defaults: {
    route: '',
    distance: '2km',
  },
  fields: [expresswayRouteField, previewDistanceField],
  Render: ExpresswayEndPreviewSign,
  filenamePart: config => config.distance,
  summary: config => config.distance,
}
