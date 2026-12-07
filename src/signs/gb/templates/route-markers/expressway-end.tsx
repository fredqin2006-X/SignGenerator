import {
  Board, EXPRESSWAY_SHIELD_HEIGHT, GbSvg, Shield, findRoute, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  SYMBOL_HEIGHT, SYMBOL_WIDTH, expresswayRouteField,
} from './_shared'
import {
  ExpresswaySymbol,
} from './icons'

/**
 * 路59 国家高速公路、省级高速公路终点（9.4.3，图282 a/b，E.226）。
 * 取 h = 60 cm。编号牌高 100 cm、上下空 0.4h，公路框 2.7h × 3h。
 * 国道、省道两种标题色随所引用的编号牌切换。
 */
const WIDTH = 5.5
const SHIELD_TOP = 0.2 + 0.4
const SYMBOL_TOP = SHIELD_TOP + EXPRESSWAY_SHIELD_HEIGHT + 0.4
const HEIGHT = SYMBOL_TOP + SYMBOL_HEIGHT + 0.6

interface Config extends Record<string, unknown> {
  route: string
}

function ExpresswayEndSign({
  config, roadSignList,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const route = findRoute(roadSignList, config.route)
  const middle = WIDTH / 2

  return <GbSvg width={WIDTH} height={HEIGHT} label="国家高速公路、省级高速公路终点">
    <Board width={WIDTH} height={HEIGHT} />
    {route && <Shield
      sign={route} roadSignList={roadSignList} fonts={fonts}
      x={middle} y={SHIELD_TOP} height={EXPRESSWAY_SHIELD_HEIGHT} anchor="middle"
    />}
    <ExpresswaySymbol x={middle - SYMBOL_WIDTH / 2} y={SYMBOL_TOP} end />
  </GbSvg>
}

export const expresswayEnd: SpecDefinition<Config> = {
  template: 'gb-expressway-end',
  label: '国家高速公路、省级高速公路终点',
  category: 'route-markers',
  gb: {
    code: '路59',
    figure: '图282',
    drawing: 'E.226',
    clause: '9.4.3',
  },
  keywords: ['高速公路终点', '省级高速终点'],
  plate: 'green',
  defaults: {
    route: '',
  },
  fields: [expresswayRouteField],
  Render: ExpresswayEndSign,
}
