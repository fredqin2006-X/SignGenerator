/**
 * 路70 收费站预告及收费站（9.5.3，图 294，E.237 a)–c)），h 为“收费站”字高。
 */
import {
  Board, Distance, GbSvg, Han, Rect, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  distanceSize, distanceUnitOptions, formatDistance, UpperPanel,
} from './_shared'
import {
  EtcIcon, TollBoothIcon,
} from './icons'

// E.237：版面以印刷总长 8h、总高 6.9h 为准，a) 底链印数合计 8.1h。
const WIDTH = 8
const HEIGHT = 6.9
const DIVIDER_Y = 4.8
const LOWER_TOP = 5.3

interface Config extends Record<string, unknown> {
  mode: 'preview' | 'station'
  distance: number
  unit: 'km' | 'm'
}

function EtcTollPlazaSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  const black = colors.resolve('black')
  const preview = config.mode === 'preview'
  const distance = formatDistance(config.distance)
  const size = distanceSize(fonts.latin, distance, config.unit, 3)
  return <GbSvg
    width={WIDTH} height={HEIGHT} label={preview ? `收费站 ${distance} ${config.unit}` : '收费站'}
  >
    <Board width={WIDTH} height={HEIGHT} />
    <UpperPanel width={WIDTH} bottom={DIVIDER_Y} fill={colors.resolve('yellow')} />
    <Rect x={0.2} y={DIVIDER_Y} width={7.6} height={0.1} />
    {/* E.237：上区字格 0.5h、间距 0.2h，黑色 ETC 字标参照图 294 的比例。 */}
    <Han text="电子收费" x={1.1} y={1.5} size={0.5} gap={0.2} font={fonts.han} fill={black} />
    <EtcIcon x={1.1} y={1.67} size={2.65} fill={black} />
    <TollBoothIcon x={4.2} y={1} size={3} fill={black} />
    <Han
      text="收费站" x={preview ? 0.6 : WIDTH / 2} y={LOWER_TOP} gap={0.2}
      anchor={preview ? 'start' : 'middle'} font={fonts.han}
    />
    {preview && <Distance
      value={distance} unit={config.unit} x={7.4} y={LOWER_TOP + 1 - size}
      size={size} anchor="end" font={fonts.latin}
    />}
  </GbSvg>
}

export const etcTollPlaza: SpecDefinition<Config> = {
  template: 'gb-etc-toll-plaza',
  label: '设有 ETC 车道的收费站预告及收费站',
  category: 'facilities',
  gb: {
    code: '路70', figure: '图294 a)–c)', drawing: 'E.237 a)–c)', clause: '9.5.3',
  },
  keywords: ['电子收费', '收费广场', 'ETC 收费站'],
  plate: 'green',
  defaults: {
    mode: 'preview', distance: 1, unit: 'km',
  },
  fields: [
    {
      type: 'segmented',
      key: 'mode',
      label: '版式',
      options: [
        {
          value: 'preview', label: '收费站预告',
        },
        {
          value: 'station', label: '收费站',
        },
      ],
    },
    {
      type: 'number',
      key: 'distance',
      label: '预告距离',
      min: 0.1,
      max: 9999,
      step: 0.1,
      when: config => config.mode === 'preview',
    },
    {
      type: 'segmented',
      key: 'unit',
      label: '距离单位',
      options: distanceUnitOptions,
      when: config => config.mode === 'preview',
    },
  ],
  Render: EtcTollPlazaSign,
  filenamePart: config => config.mode === 'preview' ? `${formatDistance(config.distance)}${config.unit}` : '收费站',
}
