import {
  Han, Latin, Rect, U, latinWidth, type GbFonts,
} from '@/signs/gb/kit'
import type {
  ChoiceField, RouteField, TextField,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

export const SYMBOL_WIDTH = 2.7
export const SYMBOL_HEIGHT = 3

export const expresswayRouteField: RouteField = {
  type: 'route',
  key: 'route',
  label: '高速公路编号牌',
  accept: ['expressway'],
}

export const roadNameField: TextField = {
  type: 'text',
  key: 'roadName',
  label: '道路名称',
  max: 10,
}

export type PreviewDistanceValue = '2km' | '1km' | '500m'

export const previewDistanceField: ChoiceField = {
  type: 'segmented',
  key: 'distance',
  label: '距终点',
  options: [
    {
      value: '2km', label: '2 km',
    },
    {
      value: '1km', label: '1 km',
    },
    {
      value: '500m', label: '500 m',
    },
  ],
}

/** 图279、281、283：白色路名区接到白色边框，保留 0.1h 绿衬边。 */
export function RoadNameBand({
  name, width, gap, fonts,
}: { name: string; width: number; gap: number; fonts: GbFonts }) {
  const {
    border, plate,
  } = useSignColors()
  const bandWidth = width - 0.2
  return <>
    <Rect x={0.1} y={0.1} width={bandWidth} height={2} radius={0.3} fill={border} />
    <Rect x={0.1} y={0.4} width={bandWidth} height={1.7} fill={border} />
    <Han
      text={name} x={width / 2} y={0.6} gap={gap}
      anchor="middle" fill={plate} font={fonts.han}
    />
  </>
}

/** E.224、E.225：预告距离的数字与单位落在两个字格，均与图形框底对齐。 */
export function PreviewDistance({
  value, right, bottom, fonts,
}: { value: PreviewDistanceValue; right: number; bottom: number; fonts: GbFonts }) {
  const metres = value === '500m'
  const number = metres ? '500' : value.slice(0, 1)
  const unit = metres ? 'm' : 'km'
  const unitWidth = metres ? 0.4 : 1
  const numberWidth = metres ? 2 : 0.6
  const unitSize = metres ? 0.4 : 0.5
  return <>
    <FittedLatin
      text={number} x={right - unitWidth - 0.2 - numberWidth / 2}
      y={bottom - 1} size={1} maxWidth={numberWidth} font={fonts.latin}
    />
    <FittedLatin
      text={unit} x={right - unitWidth / 2} y={bottom - unitSize}
      size={unitSize} maxWidth={unitWidth} reference={unit} font={fonts.latin}
    />
  </>
}

/** 固定字格保留字高，字形较宽时只收窄水平方向。 */
export function FittedLatin({
  text, x, y, size, maxWidth, font, reference, fill,
}: {
  text: string; x: number; y: number; size: number; maxWidth: number
  font: GbFonts['latin']; reference?: string; fill?: string
}) {
  const naturalWidth = latinWidth(font, text, size, {
    reference,
  })
  const scale = Math.min(1, maxWidth / naturalWidth)
  return <g transform={`translate(${x * U} 0) scale(${scale} 1)`}>
    <Latin
      text={text} x={0} y={y} size={size} anchor="middle"
      reference={reference} font={font} fill={fill}
    />
  </g>
}
