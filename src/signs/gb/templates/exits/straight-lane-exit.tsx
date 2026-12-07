import {
  useId,
} from 'react'

import {
  Board, DownChevronArrow, EXPRESSWAY_SHIELD_HEIGHT, FRAME_INSET, GbSvg, Han,
  Rect, Shield, U, findRoute, hanWidth, shieldWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  SignColorsProvider, useSignColors,
} from '@/signs/shared/sign-colors'

import {
  BOARD_TOP, CONTENT_EDGE, DiagonalArrow, ExitBadge, NAME_GAP, exitNumberField,
} from './_shared'

/**
 * 路48（9.3.8.2，图 270a)～c)，制作图例 E.215a)～b)）。
 * 取 h=60 cm。上排编号牌高 100 cm，方位字与牌垂直居中；
 * E.215 的单/双箭头按正文图对应 b)/c)，a) 的向下箭头沿用单箭头尺寸（推定）。
 */
const ROUTE_TOP = FRAME_INSET + 0.4
const PLACES_TOP = ROUTE_TOP + EXPRESSWAY_SHIELD_HEIGHT + 0.4
const BAND_TOP = PLACES_TOP + 1 + 0.3
const ARROW_TOP = BAND_TOP + 0.3
const HEIGHT = ARROW_TOP + 1 + CONTENT_EDGE
const BADGE_GAP = 0.3

interface Config extends Record<string, unknown> {
  layout: 'a' | 'b' | 'c'
  number: number
  suffix: string
  route: string
  direction: '' | '东' | '南' | '西' | '北'
  place: string
}

function StraightLaneExitSign({
  config, roadSignList,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  const clip = useId()
  const yellow = colors.resolve('yellow')
  const black = colors.resolve('black')
  const route = findRoute(roadSignList, config.route)
  const shield = route ? shieldWidth(route, EXPRESSWAY_SHIELD_HEIGHT, fonts) : 0
  const withDirection = Boolean(config.direction)
  const directionX = shield + (route ? BADGE_GAP : 0)
  const headerWidth = withDirection ? directionX + 1 : shield
  const double = config.layout === 'c'
  // E.215 两组宽度链约为 6.2h / 8.5h，内容变宽时保留两侧留白。
  const width = Math.max(double ? 8.5 : 6.2,
    headerWidth + 2 * (FRAME_INSET + (double ? 2.4 : 1.2)),
    hanWidth(config.place, 1, NAME_GAP) + 2 * CONTENT_EDGE)
  const headerX = (width - headerWidth) / 2
  const directionY = ROUTE_TOP + (EXPRESSWAY_SHIELD_HEIGHT - 1) / 2
  return <GbSvg width={width} height={BOARD_TOP + HEIGHT} label={`出口 ${config.number}${config.suffix} · ${config.place}`}>
    <ExitBadge width={width} number={config.number} suffix={config.suffix} fonts={fonts} />
    <g transform={`translate(0 ${BOARD_TOP * U})`}>
      <Board width={width} height={HEIGHT} />
      <defs>
        <clipPath id={clip}>
          <rect y={BAND_TOP * U} width={width * U} height={(HEIGHT - BAND_TOP) * U} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <SignColorsProvider colors={{
          ...colors, plate: yellow, border: black,
        }}>
          <Board width={width} height={HEIGHT} />
        </SignColorsProvider>
      </g>
      {route && <Shield
        sign={route} roadSignList={roadSignList} x={headerX} y={ROUTE_TOP}
        height={EXPRESSWAY_SHIELD_HEIGHT} fonts={fonts}
      />}
      {withDirection && <>
        <Rect x={headerX + directionX} y={directionY} width={1} height={1} />
        <Han
          text={config.direction} x={headerX + directionX + 0.5} y={directionY + 0.06}
          size={0.88} anchor="middle" font={fonts.han} fill={colors.plate}
        />
      </>}
      <Han
        text={config.place} x={width / 2} y={PLACES_TOP} gap={NAME_GAP}
        anchor="middle" font={fonts.han}
      />
      {config.layout === 'a' && <DownChevronArrow x={width / 2} y={ARROW_TOP} a={1 / 1.4} fill={black} />}
      {config.layout === 'b' && <DiagonalArrow center={width / 2} y={ARROW_TOP} fill={black} />}
      {double && <>
        <DiagonalArrow center={CONTENT_EDGE + 0.5} y={ARROW_TOP} fill={black} />
        <DiagonalArrow center={width - CONTENT_EDGE - 0.5} y={ARROW_TOP} fill={black} />
      </>}
    </g>
  </GbSvg>
}

export const straightLaneExit: SpecDefinition<Config> = {
  template: 'gb-straight-lane-exit',
  label: '直出车道出口方向',
  category: 'entrance-exit',
  gb: {
    code: '路48', figure: '图270', drawing: 'E.215', clause: '9.3.8.2',
  },
  keywords: ['直出车道', '出口方向', '黄底黑箭头'],
  plate: 'green',
  defaults: {
    layout: 'a', number: 133, suffix: 'B', route: '', direction: '北', place: '永州',
  },
  fields: [
    {
      type: 'select',
      key: 'layout',
      label: '图示',
      options: [
        {
          value: 'a', label: 'a）向下',
        },
        {
          value: 'b', label: 'b）右上',
        },
        {
          value: 'c', label: 'c）两端右上',
        },
      ],
    },
    exitNumberField,
    {
      type: 'text', key: 'suffix', label: '编号后缀', max: 1, allow: 'AB', allowEmpty: true,
    },
    {
      type: 'route', key: 'route', label: '道路编号牌', accept: ['expressway'],
    },
    {
      type: 'select',
      key: 'direction',
      label: '方位',
      options: [
        {
          value: '', label: '无',
        },
        ...['东', '南', '西', '北'].map(value => ({
          value, label: value,
        })),
      ],
    },
    {
      type: 'text', key: 'place', label: '地名', max: 10,
    },
  ],
  filenamePart: config => `${config.number}${config.suffix}_${config.place}`,
  Render: StraightLaneExitSign,
}
