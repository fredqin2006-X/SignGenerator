import {
  GbSvg, findRoute, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  EXPRESSWAY_POST_CM as CM, EXPRESSWAY_POST_HEIGHT as HEIGHT,
  EXPRESSWAY_POST_WIDTH as WIDTH, ExpresswayPostFrame,
} from './_post-frame'
import {
  FittedLatin, expresswayRouteField,
} from './_shared'

/**
 * 路62 里程牌（9.4.5.1，图285，E.229）。换算取 h = 20 cm。
 * 版面 70×48 cm；里程字格 54×18 cm，顶距 2+2+5 cm。
 * 32 cm 以下为 20×8 cm 编号字格；图285 只印白色路号。
 */
const DIGIT_TOP = (2 + 2 + 5) * CM
const ROUTE_TOP = (2 + 2 + 5 + 18 + 5) * CM

interface Config extends Record<string, unknown> {
  route: string
  km: number
}

function ExpresswayKmPostSign({
  config, roadSignList,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const route = findRoute(roadSignList, config.route)

  return <GbSvg width={WIDTH} height={HEIGHT} label={`高速公路里程牌 ${config.km} km`}>
    <ExpresswayPostFrame />
    <FittedLatin
      text={String(config.km)} x={WIDTH / 2} y={DIGIT_TOP}
      size={18 * CM} maxWidth={54 * CM} font={fonts.latin}
    />
    {route && <FittedLatin
      text={route.code} x={WIDTH / 2} y={ROUTE_TOP}
      size={8 * CM} maxWidth={20 * CM} font={fonts.latin}
    />}
  </GbSvg>
}

export const expresswayKmPost: SpecDefinition<Config> = {
  template: 'gb-expressway-km-post',
  label: '里程牌（高速公路）',
  category: 'route-markers',
  gb: {
    code: '路62',
    figure: '图285',
    drawing: 'E.229',
    clause: '9.4.5.1',
  },
  keywords: ['里程桩', '公里牌', '高速公路里程牌'],
  plate: 'green',
  defaults: {
    route: '',
    km: 2658,
  },
  fields: [
    {
      ...expresswayRouteField,
      help: '按图285仅显示编号牌上的白色道路编号。',
    },
    {
      type: 'number',
      key: 'km',
      label: '公里数',
      min: 0,
      max: 9999,
      step: 1,
      unit: 'km',
    },
  ],
  Render: ExpresswayKmPostSign,
  filenamePart: config => `${config.km}km`,
  summary: config => `${config.km} km`,
}
