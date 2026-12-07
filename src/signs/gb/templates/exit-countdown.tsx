import {
  Board, FRAME_INSET, GbSvg, Latin, U, latinWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

/**
 * 路52 300 m、200 m、100 m 出口预告（9.3.9，图 274，制作图例 E.219）。
 *
 * E.219 以厘米标注：版面 60×142，衬边、白边框各 2，数字字高 15，单位“m”字高 10.5，
 * 斜纹宽 12（300 m，3 条）、20（200 m，2 条）、24（100 m，1 条），斜纹间距等于斜纹宽。
 * 这里取 h = 20 cm，使衬边、白边框正好是工具包的 0.1h。
 */
const CM = 1 / 20
const WIDTH = 60 * CM
const HEIGHT = 142 * CM
const DIGIT = 15 * CM
const UNIT = 10.5 * CM
// 自上而下：衬边+边框 4、上空 10、数字 15、间距 5、“m” 10.5。
const DIGIT_TOP = (4 + 10) * CM
const UNIT_TOP = DIGIT_TOP + DIGIT + 5 * CM

const STRIPES: Record<Distance, { width: number; count: number; top: number }> = {
  // 第一条斜纹上缘在高侧边线上距版面顶（cm）：14 + 数字 15 + 15 = 44；100 m 为 14 + 15 + 33 = 62。
  // 校核：300 m 44 + 12×5 + 34 + 4 = 142，200 m 44 + 20×3 + 34 + 4 = 142，100 m 62 + 24 + 52 + 4 = 142。
  300: {
    width: 12, count: 3, top: 44,
  },
  200: {
    width: 20, count: 2, top: 44,
  },
  100: {
    width: 24, count: 1, top: 62,
  },
}
// 斜纹倾角：横向穿过 52 cm 内宽时下降约 29 cm（图 E.219）。
const STRIPE_DROP = 29 / 52

type Distance = '300' | '200' | '100'

interface Config extends Record<string, unknown> {
  distance: Distance
  side: 'left' | 'right'
}

function ExitCountdownSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  const stripe = STRIPES[config.distance]
  const inner = FRAME_INSET
  const innerWidth = WIDTH - inner * 2
  const bands = Array.from({
    length: stripe.count,
  }, (_, index) => {
    const top = (stripe.top + index * stripe.width * 2) * CM
    const height = stripe.width * CM
    const drop = innerWidth * STRIPE_DROP
    // 设置于左侧：斜纹自左上向右下；设置于右侧：自左下向右上。
    const [leftY, rightY] = config.side === 'left' ? [top, top + drop] : [top + drop, top]
    return [
      [inner, leftY],
      [WIDTH - inner, rightY],
      [WIDTH - inner, rightY + height],
      [inner, leftY + height],
    ] as Array<[number, number]>
  })
  const digitWidth = latinWidth(fonts.latin, config.distance, DIGIT)
  const clipId = `exit-countdown-${config.distance}-${config.side}`
  return <GbSvg width={WIDTH} height={HEIGHT} label={`${config.distance} m 出口预告`}>
    <Board width={WIDTH} height={HEIGHT} />
    <defs>
      <clipPath id={clipId}>
        <rect
          x={inner * U} y={inner * U} width={innerWidth * U} height={(HEIGHT - inner * 2) * U}
          rx={0.2 * U}
        />
      </clipPath>
    </defs>
    <g clipPath={`url(#${clipId})`}>
      {bands.map((points, index) => <path
        key={index}
        d={points.map(([x, y], i) => `${i ? 'L' : 'M'}${x * U} ${y * U}`).join('') + 'Z'}
        fill={colors.text}
      />)}
    </g>
    <Latin
      text={config.distance} x={WIDTH / 2 - digitWidth / 2} y={DIGIT_TOP} size={DIGIT}
      font={fonts.latin}
    />
    <Latin
      text="m" x={WIDTH / 2} y={UNIT_TOP} size={UNIT} anchor="middle" font={fonts.latin}
      reference="m"
    />
  </GbSvg>
}

export const exitCountdown: SpecDefinition<Config> = {
  template: 'gb-exit-countdown',
  label: '300/200/100 m 出口预告',
  category: 'entrance-exit',
  gb: {
    code: '路52', figure: '图274', drawing: 'E.219', clause: '9.3.9',
  },
  keywords: ['出口预告', '倒计时', '斜纹', '300米', '200米', '100米'],
  plate: 'green',
  defaults: {
    distance: '300',
    side: 'right',
  },
  fields: [
    {
      type: 'segmented',
      key: 'distance',
      label: '距出口',
      options: [
        {
          value: '300', label: '300 m',
        },
        {
          value: '200', label: '200 m',
        },
        {
          value: '100', label: '100 m',
        },
      ],
    },
    {
      type: 'segmented',
      key: 'side',
      label: '设置位置',
      help: '决定斜纹方向：左侧自左上向右下，右侧自左下向右上。',
      options: [
        {
          value: 'left', label: '左侧',
        },
        {
          value: 'right', label: '右侧',
        },
      ],
    },
  ],
  Render: ExitCountdownSign,
  filenamePart: config => `${config.distance}m_${config.side === 'left' ? '左侧' : '右侧'}`,
  summary: config => `${config.distance} m · ${config.side === 'left' ? '左侧' : '右侧'}`,
}
