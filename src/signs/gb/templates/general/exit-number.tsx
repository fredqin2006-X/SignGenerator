import {
  Board, GbSvg, Han, Latin, U, latinWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

/**
 * 路41 出口编号（9.3.7，图 263a)～c)，制作图例 E.207）。
 * 取 h=30 cm，衬边、白边框各 3 cm；版面高 100 cm、宽 235 或 300 cm。
 */
const CM = 1 / 30
const HEIGHT = 100 * CM
const OVAL_LEFT = (3 + 3 + 9 + 30 + 8 + 30 + 10) * CM
// E.207 的 80 cm 是椭圆总高，50 cm 是其内部编号文字格高。
const OVAL_RADIUS_Y = 40 * CM
const DIGIT_HEIGHT = 50 * CM
const SUFFIX_HEIGHT = 30 * CM
const LABEL_CENTER = (15 + 34) * CM

interface Config extends Record<string, unknown> {
  layout: 'right' | 'right-wide' | 'left'
  number: number
  suffix: string
}

function ExitNumberSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  const wide = config.layout === 'right-wide'
  const left = config.layout === 'left'
  const width = (wide ? 300 : 235) * CM
  const ovalWidth = (wide ? 195 : 130) * CM
  const ovalCenter = OVAL_LEFT + ovalWidth / 2
  const number = String(config.number)
  const suffix = wide ? config.suffix : ''
  const suffixOptions = {
    reference: 'AB',
  }
  const suffixWidth = latinWidth(fonts.latin, suffix, SUFFIX_HEIGHT, suffixOptions)
  const digitWidth = latinWidth(fonts.latin, number, DIGIT_HEIGHT)
  const gap = suffix ? 0.1 : 0
  const numberWidth = digitWidth + gap + suffixWidth
  // E.207：可用编号格宽 100/165 cm，较宽编号等比缩放至格内。
  const scale = Math.min(1, (ovalWidth - 30 * CM) / numberWidth)
  const numberX = ovalCenter - numberWidth * scale / 2
  const bottom = HEIGHT / 2 + DIGIT_HEIGHT * scale / 2
  return <GbSvg width={width} height={HEIGHT} label={`${left ? '左' : ''}出口 ${number}${suffix}`}>
    <Board width={width} height={HEIGHT} />
    <ellipse
      cx={ovalCenter * U} cy={HEIGHT * U / 2}
      rx={ovalWidth * U / 2} ry={OVAL_RADIUS_Y * U} fill={colors.text}
    />
    {left && <Han text="左" x={LABEL_CENTER} y={15 * CM} anchor="middle" font={fonts.han} />}
    <Han
      text="出口" x={LABEL_CENTER} y={(left ? 55 : 35) * CM} gap={8 * CM}
      anchor="middle" font={fonts.han}
    />
    <Latin
      text={number} x={numberX} y={bottom - DIGIT_HEIGHT * scale}
      size={DIGIT_HEIGHT * scale} font={fonts.latin} fill={colors.plate}
    />
    {suffix && <Latin
      text={suffix} x={numberX + (digitWidth + gap) * scale} y={bottom - SUFFIX_HEIGHT * scale}
      size={SUFFIX_HEIGHT * scale} reference="AB" font={fonts.latin} fill={colors.plate}
    />}
  </GbSvg>
}

export const exitNumber: SpecDefinition<Config> = {
  template: 'gb-exit-number',
  label: '出口编号',
  category: 'entrance-exit',
  gb: {
    code: '路41', figure: '图263', drawing: 'E.207', clause: '9.3.7',
  },
  keywords: ['出口编号', '左出口', '出口号码'],
  plate: 'green',
  defaults: {
    layout: 'right', number: 119, suffix: 'A-B',
  },
  fields: [
    {
      type: 'segmented',
      key: 'layout',
      label: '版式',
      options: [
        {
          value: 'right', label: '右侧',
        },
        {
          value: 'right-wide', label: '右侧（加宽）',
        },
        {
          value: 'left', label: '左侧',
        },
      ],
    },
    {
      type: 'number', key: 'number', label: '编号数字', min: 0, max: 9999, step: 1,
    },
    {
      type: 'text',
      key: 'suffix',
      label: '编号后缀',
      max: 3,
      allow: 'A-Z-',
      allowEmpty: true,
      when: config => config.layout === 'right-wide',
    },
  ],
  Render: ExitNumberSign,
  filenamePart: config => `${config.number}${config.layout === 'right-wide' ? config.suffix : ''}`,
  summary: config => `${config.layout === 'left' ? '左' : ''}出口 ${config.number}${config.layout === 'right-wide' ? config.suffix : ''}`,
}
