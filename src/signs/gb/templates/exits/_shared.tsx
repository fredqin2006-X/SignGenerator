import {
  Board, FRAME_INSET, GbArrow, Han, Latin, U, hanWidth, latinWidth,
} from '@/signs/gb/kit'
import type {
  GbFonts,
} from '@/signs/gb/kit'
import type {
  FieldSpec,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

// E.207：附牌 235×100 cm（带两三位字母后缀时用 300 cm 宽版）。主牌取 h=60 cm，附牌自己的字高为 30 cm。
const CM = 1 / 60
const BADGE_WIDTH = 235 * CM
const WIDE_BADGE_WIDTH = 300 * CM
const BADGE_HEIGHT = 100 * CM
const OVAL_LEFT = 95 * CM

// 正文图中附牌与主牌分开，间隙约 0.1h（推定）。
export const BOARD_TOP = BADGE_HEIGHT + 0.1
export const CONTENT_EDGE = FRAME_INSET + 0.4
export const NAME_GAP = 0.2

/** 单个字母仍用 235 cm 版（图 270），“A-B”这类较长后缀用 300 cm 宽版（E.207）。 */
export function exitBadgeWidth(suffix = '') {
  return suffix.length > 1 ? WIDE_BADGE_WIDTH : BADGE_WIDTH
}

export function ExitBadge({
  width, number, left = false, suffix = '', fonts,
}: { width: number; number: number; left?: boolean; suffix?: string; fonts: GbFonts }) {
  const colors = useSignColors()
  const digits = String(number)
  const badgeWidth = exitBadgeWidth(suffix)
  const ovalWidth = (badgeWidth === BADGE_WIDTH ? 130 : 195) * CM
  const ovalCenter = OVAL_LEFT + ovalWidth / 2
  const digitHeight = 50 * CM
  const suffixHeight = 30 * CM
  const gap = suffix ? 3 * CM : 0
  const digitWidth = latinWidth(fonts.latin, digits, digitHeight)
  const numberWidth = digitWidth + gap + latinWidth(fonts.latin, suffix, suffixHeight, {
    reference: 'AB',
  })
  // 图 270 的单字母仍在短椭圆内，数字与字母按 E.207 底对齐并一起缩放。
  const scale = Math.min(1, (ovalWidth - 30 * CM) / numberWidth)
  const numberX = ovalCenter - numberWidth * scale / 2
  const bottom = (BADGE_HEIGHT + digitHeight * scale) / 2
  const labelX = 49 * CM
  const x = left ? 0 : width - badgeWidth
  return <g transform={`translate(${x * U} 0)`} aria-label={`${left ? '左' : ''}出口 ${digits}${suffix}`}>
    <g transform="scale(0.5)">
      <Board width={badgeWidth * 2} height={BADGE_HEIGHT * 2} />
    </g>
    <ellipse
      cx={ovalCenter * U} cy={BADGE_HEIGHT * U / 2}
      rx={ovalWidth * U / 2} ry={40 * CM * U} fill={colors.text}
    />
    {left && <Han text="左" x={labelX} y={15 * CM} size={30 * CM} anchor="middle" font={fonts.han} />}
    <Han
      text="出口" x={labelX} y={(left ? 55 : 35) * CM} size={30 * CM}
      gap={8 * CM} anchor="middle" font={fonts.han}
    />
    <Latin
      text={digits} x={numberX} y={bottom - digitHeight * scale}
      size={digitHeight * scale} font={fonts.latin} fill={colors.plate}
    />
    {suffix && <Latin
      text={suffix} x={numberX + (digitWidth + gap) * scale} y={bottom - suffixHeight * scale}
      size={suffixHeight * scale} reference="AB" font={fonts.latin} fill={colors.plate}
    />}
  </g>
}

// E.208、E.210、E.215：斜箭头占 1h 方格，箭尖在朝向侧上角。
export function DiagonalArrow({
  center, y, left = false, fill,
}: { center: number; y: number; left?: boolean; fill?: string }) {
  return <GbArrow
    x={center + (left ? -0.5 : 0.5)} y={y} a={0.79} shaft={0.65}
    direction={left ? 'up-left' : 'up-right'} fill={fill}
  />
}

export function placeRowWidth(places: string[]) {
  return places.reduce((width, place) => width + hanWidth(place, 1, NAME_GAP), 0)
    + 0.6 * (places.length - 1)
}

export function PlaceRow({
  places, center, y, fonts,
}: { places: string[]; center: number; y: number; fonts: GbFonts }) {
  const start = center - placeRowWidth(places) / 2
  return places.map((place, index) => <Han
    key={index}
    text={place} x={index === 0 ? start : start + hanWidth(places[0], 1, NAME_GAP) + 0.6}
    y={y} gap={NAME_GAP} font={fonts.han}
  />)
}

export const exitNumberField: FieldSpec = {
  type: 'number', key: 'number', label: '出口编号', min: 0, max: 9999, step: 1,
}

export const exitSuffixField: FieldSpec = {
  type: 'text', key: 'suffix', label: '编号字母', max: 3, allow: 'A-Z\\-', allowEmpty: true, uppercase: true,
  placeholder: 'A 或 A-B', help: '同一互通有多个出口时加字母，如 133A、133A-B（E.207）。',
}

export const exitSideField: FieldSpec = {
  type: 'segmented', key: 'side', label: '出口方向',
  options: [
    {
      value: 'left', label: '左出口',
    },
    {
      value: 'right', label: '右出口',
    },
  ],
}

export const previewDistances = [
  {
    value: '3km', label: '3 km',
  },
  {
    value: '2km', label: '2 km',
  },
  {
    value: '1km', label: '1 km',
  },
  {
    value: '500m', label: '500 m',
  },
]
