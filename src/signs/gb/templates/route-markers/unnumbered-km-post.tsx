import {
  GbSvg, Han, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  EXPRESSWAY_POST_CM as CM, EXPRESSWAY_POST_HEIGHT as HEIGHT,
  EXPRESSWAY_POST_WIDTH as WIDTH, ExpresswayPostFrame,
} from './_post-frame'
import {
  FittedLatin, roadNameField,
} from './_shared'

/**
 * 路63 无编号的高速公路或城市快速路里程牌（9.4.5.1，图286，E.230）。
 * 换算取 h = 20 cm，版面固定 70×48 cm。公里数字字高 18 cm；
 * 道路名称区从顶缘下 32 cm 起，四格各 8 cm，间距 0.8 cm。
 */
const DIGIT_TOP = (2 + 2 + 5) * CM
const NAME_TOP = (2 + 2 + 5 + 18 + 5) * CM

interface Config extends Record<string, unknown> {
  roadName: string
  km: number
}

function UnnumberedKmPostSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()

  return <GbSvg width={WIDTH} height={HEIGHT} label={`${config.roadName}里程牌 ${config.km} km`}>
    <ExpresswayPostFrame />
    <FittedLatin
      text={String(config.km)} x={WIDTH / 2} y={DIGIT_TOP}
      size={18 * CM} maxWidth={54 * CM} font={fonts.latin}
    />
    <Han
      text={config.roadName} x={WIDTH / 2} y={NAME_TOP}
      size={8 * CM} gap={0.8 * CM} anchor="middle" font={fonts.han}
    />
  </GbSvg>
}

export const unnumberedKmPost: SpecDefinition<Config> = {
  template: 'gb-unnumbered-km-post',
  label: '无编号的高速公路或城市快速路里程牌',
  category: 'route-markers',
  gb: {
    code: '路63',
    figure: '图286',
    drawing: 'E.230',
    clause: '9.4.5.1',
  },
  keywords: ['无编号里程牌', '快速路公里牌'],
  plate: 'green',
  defaults: {
    roadName: '水官高速',
    km: 110,
  },
  fields: [
    {
      ...roadNameField,
      max: 4,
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
  Render: UnnumberedKmPostSign,
  filenamePart: config => `${config.roadName}_${config.km}km`,
  summary: config => `${config.roadName} · ${config.km} km`,
}
