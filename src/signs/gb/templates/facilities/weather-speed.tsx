/**
 * 路66 特殊天气建议速度（9.4.7，图 289，E.233），h 由制作图例给定。
 */
import {
  Board, Distance, GbSvg, Rect, U, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  distanceSize,
} from './_shared'

// E.233：图形区 3h，顶距 0.6h；黄框 2.6h×1.2h，两侧各 0.7h。
const WIDTH = 4
const HEIGHT = 6
const SPEED_TOP = 4.1

interface Config extends Record<string, unknown> {
  weather: 'fog' | 'rain' | 'snow'
  confirmationLines: 'one' | 'two'
  speed: number
}

function WeatherSpeedSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  const speed = String(config.speed)
  // E.233 仅给出黄框大小，图 289 的数字字高按约 0.56h 取值。
  const size = distanceSize(fonts.latin, speed, 'km/h', 2.24, 0.56)
  return <GbSvg width={WIDTH} height={HEIGHT} label={`特殊天气建议速度 ${speed} km/h`}>
    <Board width={WIDTH} height={HEIGHT} />
    <g transform={`translate(${0.5 * U} ${0.6 * U}) scale(${3 * U / 100})`} fill={colors.text}>
      <path d="M28 14 10 91H0L23 14Zm30 0 23 77h-10L53 14ZM38 24h5v7h-5Zm-1 19h7l1 8h-8Zm-1 27h9l1 21H35Z" transform="translate(7 0)" />
      {config.confirmationLines === 'one'
        ? <path d="M75 41a10 10 0 0 1 6 19Z" />
        : <path d="M70 22a8 8 0 0 1 5 15ZM82 65a10 10 0 0 1 6 19Z" />}
      <path d="M0 0h94v5q0 11-13 9-8 10-23 5-12 16-33 0Q13 36 3 22 0 18 0 14Z" fill="#ADAFB1" />
      {config.weather === 'rain' && <path d="m14 6-4 7m24-7-4 7m24-7-4 7m24-7-4 7" stroke={colors.plate} strokeWidth="2.2" />}
      {config.weather === 'snow' && <path d="M12 6v8M8 10h8m16-4v8m-4-4h8m16-4v8m-4-4h8m16-4v8m-4-4h8" stroke={colors.plate} strokeWidth="1.6" />}
    </g>
    <Rect x={0.7} y={SPEED_TOP} width={2.6} height={1.2} radius={0.24} fill={colors.resolve('yellow')} />
    <Distance
      value={speed} unit="km/h" x={WIDTH / 2} y={SPEED_TOP + (1.2 - size) / 2}
      size={size} anchor="middle" font={fonts.latin} fill={colors.resolve('black')}
    />
  </GbSvg>
}

export const weatherSpeed: SpecDefinition<Config> = {
  template: 'gb-weather-speed',
  label: '特殊天气建议速度',
  category: 'facilities',
  gb: {
    code: '路66', figure: '图289 a)–b)', drawing: 'E.233', clause: '9.4.7',
  },
  keywords: ['雾天', '雨天', '雪天', '车距确认线'],
  plate: 'green',
  defaults: {
    weather: 'fog', confirmationLines: 'one', speed: 50,
  },
  fields: [
    {
      type: 'segmented',
      key: 'weather',
      label: '天气类型',
      help: '图 289 共用云带图形，雨、雪选项增加示意记号。',
      options: [
        {
          value: 'fog', label: '雾',
        },
        {
          value: 'rain', label: '雨',
        },
        {
          value: 'snow', label: '雪',
        },
      ],
    },
    {
      type: 'segmented',
      key: 'confirmationLines',
      label: '可见车距确认线',
      options: [
        {
          value: 'one', label: '一条',
        },
        {
          value: 'two', label: '两条',
        },
      ],
    },
    {
      type: 'number',
      key: 'speed',
      label: '建议速度',
      min: 5,
      max: 120,
      step: 5,
      unit: 'km/h',
    },
  ],
  Render: WeatherSpeedSign,
  filenamePart: config => `${config.speed}kmh`,
}
