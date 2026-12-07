/**
 * 路69 救援电话（9.5.2，图 293，E.236），h 为下方电话号码字高。
 */
import {
  Board, GbSvg, Han, Latin, U, latinWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  PhoneIcon,
} from './icons'

// E.236：上、右分段分别多 0.1h，取印刷总长 4.3h、总高 2.8h。
const WIDTH = 4.3
const HEIGHT = 2.8
const NUMBER_WIDTH = 2.65
const NUMBER_BOTTOM = 2.3

interface Config extends Record<string, unknown> {
  phone: string
}

function RescuePhoneSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  const numberSize = Math.min(1, NUMBER_WIDTH / latinWidth(fonts.latin, config.phone))
  return <GbSvg width={WIDTH} height={HEIGHT} label={`救援电话 ${config.phone}`}>
    <Board width={WIDTH} height={HEIGHT} />
    <Han text="救援" x={0.7} y={0.5} size={0.5} font={fonts.han} />
    <Latin
      text={config.phone} x={0.35} y={NUMBER_BOTTOM - numberSize}
      size={numberSize} font={fonts.latin}
    />
    <g transform={`translate(${3.74 * U} ${2.1 * U}) scale(-0.8 -1)`}>
      <PhoneIcon x={0} y={0} size={1.5} fill={colors.text} />
    </g>
  </GbSvg>
}

export const rescuePhone: SpecDefinition<Config> = {
  template: 'gb-rescue-phone',
  label: '救援电话',
  category: 'facilities',
  gb: {
    code: '路69', figure: '图293', drawing: 'E.236', clause: '9.5.2',
  },
  keywords: ['救援', '报警', '求助电话', '12122'],
  plate: 'green',
  defaults: {
    phone: '12122',
  },
  fields: [
    {
      type: 'text',
      key: 'phone',
      label: '救援电话号码',
      max: 16,
      allow: '0-9+\\- ',
    },
  ],
  Render: RescuePhoneSign,
  summary: config => config.phone,
  filenamePart: config => config.phone,
}
