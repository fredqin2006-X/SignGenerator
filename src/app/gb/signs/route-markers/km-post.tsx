import {
  PostFrame,
} from './_post-frame'
import {
  FittedLatin,
} from './_shared'
import {
  Shield,
} from '../../../generators/intersection/label-stack'
import {
  GbSvg, U, findRoute, useGbFonts,
} from '../../kit'

import type {
  SpecDefinition, SpecSignProps,
} from '../../types'

/**
 * 路28 一般道路里程牌（8.6.5，图244，E.192），换算取 h = 100 cm。
 * 版面 480×320 cm，衬边和白边各 10 cm。上方公里字格 400×120 cm，
 * 下方编号牌 190×100 cm，内含 150×60 cm 字格。按彩色图取蓝底。
 */
const CM = 1 / 100
const WIDTH = 480 * CM
const HEIGHT = 320 * CM
const DIGIT_TOP = (10 + 10 + 20) * CM
const SHIELD_TOP = (10 + 10 + 20 + 120 + 20) * CM
const SHIELD_WIDTH = (20 + 150 + 20) * CM
const SHIELD_HEIGHT = (20 + 60 + 20) * CM

interface Config extends Record<string, unknown> {
  route: string
  km: number
}

function KmPostSign({
  config, roadSignList,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const route = findRoute(roadSignList, config.route)

  return <GbSvg width={WIDTH} height={HEIGHT} label={`一般道路里程牌 ${config.km} km`}>
    <PostFrame
      width={WIDTH} height={HEIGHT}
      cutX={130 * CM} cutY={110 * CM} rim={10 * CM} radius={50 * CM}
    />
    <FittedLatin
      text={String(config.km)} x={WIDTH / 2} y={DIGIT_TOP}
      size={120 * CM} maxWidth={400 * CM} font={fonts.latin}
    />
    {route && <Shield
      sign={route} roadSignList={roadSignList}
      x={(WIDTH - SHIELD_WIDTH) * U / 2} y={SHIELD_TOP * U}
      width={SHIELD_WIDTH * U} height={SHIELD_HEIGHT * U}
      fontChinese={fonts.han} fontLatin={fonts.latin}
    />}
  </GbSvg>
}

export const kmPost: SpecDefinition<Config> = {
  template: 'gb-km-post',
  label: '里程牌（一般道路）',
  category: 'route-markers',
  gb: {
    code: '路28',
    figure: '图244',
    drawing: 'E.192',
    clause: '8.6.5',
  },
  keywords: ['普通公路', '国道里程牌', '公里桩'],
  plate: 'blue',
  defaults: {
    route: '',
    km: 220,
  },
  fields: [
    {
      type: 'route',
      key: 'route',
      label: '一般道路编号牌',
      accept: ['ordinary-road'],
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
  Render: KmPostSign,
  filenamePart: config => `${config.km}km`,
  summary: config => `${config.km} km`,
}
