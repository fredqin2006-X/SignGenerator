import {
  useId,
} from 'react'

import {
  Board, GbSvg, Han, Rect, U, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  CardHandIcon, CardIcon,
} from './icons'

/** 路65（9.4.6，图288，E.232）。h 为下方“停车领卡”汉字字高。 */
const WIDTH = 6
const HEIGHT = 7
const EDGE = 0.2
// E.232：图形区从边框内沿起高 4.7h，至文字有 0.5h 间隙。
const GRAPHIC_END = EDGE + 4.7

function TakeCardSign() {
  const colors = useSignColors()
  const {
    han,
  } = useGbFonts()
  const clip = useId()
  return <GbSvg width={WIDTH} height={HEIGHT} label="停车领卡">
    <Board width={WIDTH} height={HEIGHT} />
    <defs>
      <clipPath id={clip}>
        <rect
          x={EDGE * U} y={EDGE * U} width={(WIDTH - 2 * EDGE) * U}
          height={(HEIGHT - 2 * EDGE) * U} rx={0.2 * U}
        />
      </clipPath>
    </defs>
    <g clipPath={`url(#${clip})`}>
      {/* 图288 中左侧卡机约占内框的三分之一，卡片和手的轮廓作简化。 */}
      <Rect x={EDGE} y={EDGE} width={1.75} height={4.7} fill={colors.resolve('red')} />
      <Rect
        x={EDGE} y={GRAPHIC_END} width={WIDTH - 2 * EDGE}
        height={HEIGHT - GRAPHIC_END} fill={colors.text}
      />
      <CardIcon x={1.55} y={1.35} size={1.25} fill={colors.text} />
      <CardHandIcon x={2.9} y={2.72} size={2.95} fill={colors.resolve('orange')} />
    </g>
    <Han
      text="停车领卡" x={WIDTH / 2} y={GRAPHIC_END + 0.5} gap={0.2}
      anchor="middle" font={han} fill={colors.plate}
    />
  </GbSvg>
}

export const takeCard: SpecDefinition = {
  template: 'gb-take-card',
  label: '停车领卡',
  category: 'facilities',
  gb: {
    code: '路65', figure: '图288', drawing: 'E.232', clause: '9.4.6',
  },
  keywords: ['取卡', '收费站', '停车领卡'],
  plate: 'green',
  defaults: {
  },
  fields: [],
  Render: TakeCardSign,
}
