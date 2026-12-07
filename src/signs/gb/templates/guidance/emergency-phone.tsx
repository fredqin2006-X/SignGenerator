import {
  Board, GbSvg, Han, Rect, useGbFonts,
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

/** 路67（9.5.1，图291，E.234）。取 h = 80 mm，衬边及边框各 8 mm。 */
const MM = 1 / 80
const WIDTH = 250 * MM
const HEIGHT = 400 * MM
const PANEL_WIDTH = 160 * MM
const PANEL_HEIGHT = 180 * MM
// E.234 未标电话白框的纵向位置，按制作图例比例推定距顶 118 mm。
const PANEL_Y = 118 * MM

interface Config extends Record<string, unknown> {
  showText: boolean
  text: string
}

function EmergencyPhoneSign({
  config,
}: SpecSignProps<Config>) {
  const colors = useSignColors()
  const {
    han,
  } = useGbFonts()
  const x = WIDTH / 2
  const characterCount = Array.from(config.text).length
  const textSize = Math.min(0.5, (WIDTH - 1.2 - 0.1 * (characterCount - 1)) / characterCount)
  return <GbSvg width={WIDTH} height={HEIGHT} label="紧急电话">
    <Board width={WIDTH} height={HEIGHT} />
    <Rect x={x - PANEL_WIDTH / 2} y={PANEL_Y} width={PANEL_WIDTH} height={PANEL_HEIGHT} />
    <PhoneIcon x={x - 0.94} y={PANEL_Y + 0.15} size={1.88} fill={colors.resolve('black')} />
    {config.showText && <Han text={config.text} x={x} y={4.03} size={textSize} anchor="middle" font={han} />}
  </GbSvg>
}

export const emergencyPhone: SpecDefinition<Config> = {
  template: 'gb-emergency-phone',
  label: '紧急电话',
  category: 'facilities',
  gb: {
    code: '路67', figure: '图291', drawing: 'E.234', clause: '9.5.1',
  },
  keywords: ['SOS', '求助', '电话'],
  plate: 'green',
  defaults: {
    showText: false, text: '紧急电话',
  },
  fields: [
    {
      type: 'toggle', key: 'showText', label: '附加文字', help: '图291为纯图形，默认不显示附加文字。',
    },
    {
      type: 'text', key: 'text', label: '文字', max: 6, when: config => config.showText === true,
    },
  ],
  Render: EmergencyPhoneSign,
}
