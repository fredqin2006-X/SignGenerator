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
 * 路55 高速公路起点（9.4.1，图278 a/b，E.222 a/b）。
 * 取 h = 60 cm，编号牌高 100 cm；宽按编号牌规格，双位后缀随引用的编号牌切换。
 * 正文以公路图形表示起点，上牌只有编号与其标题条。
 */
const WIDTH = 5.5
const SHIELD_TOP = 0.2 + 0.4
const SYMBOL_TOP = SHIELD_TOP + EXPRESSWAY_SHIELD_HEIGHT + 0.4
const HEIGHT = SYMBOL_TOP + SYMBOL_HEIGHT + 0.6

interface Config extends Record<string, unknown> {
  route: string
}

function ExpresswayStartSign({
  config, roadSignList,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const route = findRoute(roadSignList, config.route)
  const middle = WIDTH / 2

  return <GbSvg width={WIDTH} height={HEIGHT} label="高速公路起点">
    <Board width={WIDTH} height={HEIGHT} />
    {route && <Shield
      sign={route} roadSignList={roadSignList} fonts={fonts}
      x={middle} y={SHIELD_TOP} height={EXPRESSWAY_SHIELD_HEIGHT} anchor="middle"
    />}
    <ExpresswaySymbol x={middle - SYMBOL_WIDTH / 2} y={SYMBOL_TOP} />
  </GbSvg>
}

export const expresswayStart: SpecDefinition<Config> = {
  template: 'gb-expressway-start',
  label: '高速公路起点',
  category: 'route-markers',
  gb: {
    code: '路55',
    figure: '图278',
    drawing: 'E.222',
    clause: '9.4.1',
  },
  keywords: ['高速入口', '公路起点'],
  plate: 'green',
  defaults: {
    route: '',
  },
  fields: [{
    ...expresswayRouteField,
    help: '选择主编号牌或带两位后缀的编号牌，对应图278 a) 或 b)。',
  }],
  Render: ExpresswayStartSign,
}
