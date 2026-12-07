/**
 * 路61 道路交通信息（9.4.4，图 284，E.228），h 为下方汉字高。
 */
import {
  Board, Distance, GbSvg, Han, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  distanceSize, UpperPanel,
} from './_shared'
import {
  PhoneIcon, RadioIcon,
} from './icons'

// E.228：分段横向合计 7.4h、竖向合计 6.2h，版面取印刷总长 7.3h、总高 6h。
const WIDTH = 7.3
const HEIGHT = 6
const PANEL_BOTTOM = 3.4

interface Config extends Record<string, unknown> {
  mode: 'radio' | 'phone'
  frequency: string
  unit: 'kHz' | 'MHz'
  phone: string
}

function TrafficInfoSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  const radio = config.mode === 'radio'
  const value = radio ? config.frequency : config.phone
  const unit = radio ? config.unit : ''
  const size = distanceSize(fonts.latin, value, unit, 5.3, 0.8)
  return <GbSvg width={WIDTH} height={HEIGHT} label={`道路交通信息 ${value}${unit}`}>
    <Board width={WIDTH} height={HEIGHT} />
    <UpperPanel width={WIDTH} bottom={PANEL_BOTTOM} fill={colors.text} />
    {radio
      ? <RadioIcon x={1.55} y={0.35} size={4.2} fill={colors.plate} />
      : <PhoneIcon x={2.95} y={0.45} size={1.4} fill={colors.plate} />}
    <Distance
      value={value} unit={unit} x={radio ? 1.05 : WIDTH / 2} y={3.12 - size}
      size={size} anchor={radio ? 'start' : 'middle'} font={fonts.latin} fill={colors.plate}
    />
    <Han text="道路交通信息" x={WIDTH / 2} y={4.15} anchor="middle" font={fonts.han} />
  </GbSvg>
}

export const trafficInfo: SpecDefinition<Config> = {
  template: 'gb-traffic-info',
  label: '道路交通信息',
  category: 'facilities',
  gb: {
    code: '路61', figure: '图284', drawing: 'E.228', clause: '9.4.4',
  },
  keywords: ['交通广播', '无线电', '广播频率', '交通信息电话'],
  plate: 'green',
  defaults: {
    mode: 'radio', frequency: '1620', unit: 'kHz', phone: '12122',
  },
  fields: [
    {
      type: 'segmented',
      key: 'mode',
      label: '信息来源',
      options: [
        {
          value: 'radio', label: '广播',
        },
        {
          value: 'phone', label: '电话',
        },
      ],
    },
    {
      type: 'text',
      key: 'frequency',
      label: '广播频率',
      max: 6,
      allow: '0-9.',
      when: config => config.mode === 'radio',
    },
    {
      type: 'segmented',
      key: 'unit',
      label: '频率单位',
      when: config => config.mode === 'radio',
      options: [
        {
          value: 'kHz', label: 'kHz',
        },
        {
          value: 'MHz', label: 'MHz',
        },
      ],
    },
    {
      type: 'text',
      key: 'phone',
      label: '电话号码',
      help: '图 284 为广播示例，电话版为扩展。',
      max: 16,
      allow: '0-9+\\- ',
      when: config => config.mode === 'phone',
    },
  ],
  Render: TrafficInfoSign,
  filenamePart: config => config.mode === 'radio' ? `${config.frequency}${config.unit}` : config.phone,
}
