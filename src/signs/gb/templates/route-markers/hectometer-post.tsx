import {
  GbSvg, U, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  FittedLatin,
} from './_shared'

/**
 * 路64 百米牌（9.4.5.2，图287，E.231 a/b），取 h = 5 cm。
 * a 图直径 10 cm，百米数字高 5 cm、公里数字高 1.8 cm；
 * b 图直径 15 cm，按制作图取 7.5 cm、2.7 cm（后者超过正文通用范围上限 2.5 cm）。
 * 照图287在白底下区用绿字。0.5/0.75 cm 顶部边带均分为衬边和白边。
 */
const CM = 1 / 5

interface Config extends Record<string, unknown> {
  diameter: '10' | '15'
  hectometer: number
  km: number
}

function HectometerPostSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const {
    plate, border,
  } = useSignColors()
  const ratio = Number(config.diameter) / 10
  const cm = CM * ratio
  const diameter = 10 * cm
  const center = diameter / 2
  const c = center * U
  const inner = c - 0.5 * cm * U
  const split = 6.5 * cm * U
  const halfChord = Math.sqrt(inner ** 2 - (split - c) ** 2)

  return <GbSvg width={diameter} height={diameter} label={`百米牌 ${config.km}.${config.hectometer} km`}>
    <circle cx={c} cy={c} r={c} fill={plate} />
    <circle cx={c} cy={c} r={c - 0.25 * cm * U} fill={border} />
    <path
      d={`M${c - halfChord} ${split}A${inner} ${inner} 0 1 1 ${c + halfChord} ${split}Z`}
      fill={plate}
    />
    <FittedLatin
      text={String(config.hectometer)} x={center} y={1.1 * cm}
      size={5 * cm} maxWidth={3 * cm} font={fonts.latin}
    />
    <FittedLatin
      text={String(config.km)} x={center} y={6.8 * cm}
      size={1.8 * cm} maxWidth={(ratio === 1 ? 4.3 : 6.6) * CM}
      font={fonts.latin} fill={plate}
    />
  </GbSvg>
}

export const hectometerPost: SpecDefinition<Config> = {
  template: 'gb-hectometer-post',
  label: '百米牌',
  category: 'route-markers',
  gb: {
    code: '路64',
    figure: '图287',
    drawing: 'E.231',
    clause: '9.4.5.2',
  },
  keywords: ['百米标', '里程', '高速百米牌'],
  plate: 'green',
  defaults: {
    diameter: '10',
    hectometer: 8,
    km: 238,
  },
  fields: [
    {
      type: 'segmented',
      key: 'diameter',
      label: '直径',
      options: [
        {
          value: '10', label: '10 cm',
        },
        {
          value: '15', label: '15 cm',
        },
      ],
    },
    {
      type: 'number',
      key: 'hectometer',
      label: '百米数字',
      min: 1,
      max: 9,
      step: 1,
    },
    {
      type: 'number',
      key: 'km',
      label: '公里数',
      min: 0,
      max: 999,
      step: 1,
      unit: 'km',
    },
  ],
  Render: HectometerPostSign,
  filenamePart: config => `${config.km}.${config.hectometer}km`,
  summary: config => `${config.km}.${config.hectometer} km`,
}
