import {
  Board, GbArrow, GbSvg, Han, Latin, U, latinWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

/** 路53（9.3.10，图275a、b，E.220）。以编号字高为 h，出口汉字高 0.8h。 */
const WIDTH = 4
const HEIGHT = 5.5
const TEXT_TOP = 0.6
// E.220：椭圆宽 3.2h，高 0.4h + 1h + 0.4h。编号框宽 2.5h。
const OVAL_Y = 2.7
const NUMBER_WIDTH = 2.5

interface Config extends Record<string, unknown> {
  side: 'right' | 'left'
  number: number
}

function ExitSign({
  config,
}: SpecSignProps<Config>) {
  const colors = useSignColors()
  const fonts = useGbFonts()
  const left = config.side === 'left'
  const shift = left ? 1 : 0
  const height = HEIGHT + shift
  const number = String(config.number)
  const digitSize = Math.min(1, NUMBER_WIDTH / latinWidth(fonts.latin, number))
  return <GbSvg width={WIDTH} height={height} label={`${left ? '左' : ''}出口 ${number}`}>
    <Board width={WIDTH} height={height} />
    {left && <Han text="左" x={2} y={TEXT_TOP} size={0.8} anchor="middle" font={fonts.han} />}
    <Han text="出口" x={2} y={TEXT_TOP + shift} size={0.8} gap={0.2} anchor="middle" font={fonts.han} />
    <ellipse cx={2 * U} cy={(OVAL_Y + shift) * U} rx={1.6 * U} ry={0.9 * U} fill={colors.text} />
    <Latin
      text={number} x={2} y={OVAL_Y + shift - digitSize / 2} size={digitSize}
      anchor="middle" font={fonts.latin} fill={colors.plate}
    />
    <GbArrow
      x={left ? 1.55 : 2.45} y={4 + shift} a={0.7} shaft={0.65} direction={left ? 'up-left' : 'up-right'}
    />
  </GbSvg>
}

export const exit: SpecDefinition<Config> = {
  template: 'gb-exit',
  label: '出口',
  category: 'entrance-exit',
  gb: {
    code: '路53', figure: '图275', drawing: 'E.220', clause: '9.3.10',
  },
  keywords: ['匝道出口', '左出口', '右出口'],
  plate: 'green',
  defaults: {
    side: 'right', number: 321,
  },
  fields: [
    {
      type: 'segmented',
      key: 'side',
      label: '出口位置',
      options: [
        {
          value: 'right', label: '右出口',
        },
        {
          value: 'left', label: '左出口',
        },
      ],
    },
    {
      type: 'number', key: 'number', label: '出口编号', min: 1, max: 9999, step: 1,
    },
  ],
  Render: ExitSign,
  filenamePart: config => String(config.number),
}
