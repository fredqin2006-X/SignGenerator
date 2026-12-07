import {
  Board, Distance, EXPRESSWAY_SHIELD_HEIGHT, GbSvg, Shield, U,
  distanceWidth, findRoute, shieldWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  BOARD_TOP, CONTENT_EDGE, DiagonalArrow, ExitBadge, PlaceRow,
  exitBadgeWidth, exitNumberField, exitSideField, exitSuffixField, placeRowWidth, previewDistances,
} from './_shared'

/**
 * 路42/46（9.3.8.1，图 264a)～c)、图 266a)～d)，制作图例 E.208、E.212）。
 * 距离选“无”即路43 出口方向（图 264d)，E.209）：同一版面去掉距离，斜箭头居中。
 * 取 h=60 cm。E.208 采用印刷总高 5.6h，编号牌区高 1.5h；
 * E.212 高度按竖链推定，采用表 C.1 高速编号牌高 100 cm。
 */
const ROUTE_TOP = 0.6
const ROUTE_HEIGHT = 1.5
const PLACES_TOP = ROUTE_TOP + ROUTE_HEIGHT + 0.4
const DISTANCE_TOP = PLACES_TOP + 1 + 0.5
const HEIGHT = 5.6

interface Config extends Record<string, unknown> {
  number: number
  suffix: string
  side: 'left' | 'right'
  route: string
  places: string
  distance: '3km' | '2km' | '1km' | '500m' | 'none'
}

function ExitPreviewSign({
  config, roadSignList,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const left = config.side === 'left'
  const route = findRoute(roadSignList, config.route)
  const expressway = route?.template === 'expressway' || config.distance === '3km'
  const routeHeight = expressway ? EXPRESSWAY_SHIELD_HEIGHT : ROUTE_HEIGHT
  const extraHeight = routeHeight - ROUTE_HEIGHT
  const shield = route ? shieldWidth(route, routeHeight, fonts) : 0
  const places = config.places.trim().split(/\s+/).slice(0, 2)
  const arrowOnly = config.distance === 'none'
  const wideDistance = config.distance === '500m'
  const unit = wideDistance ? 'm' : 'km'
  const value = arrowOnly ? '' : config.distance.slice(0, -unit.length)
  const distance = distanceWidth(fonts.latin, value, unit)
  // E.208：底行两侧各留 1.2h（500 m 时各 0.6h）。缺少双地名时保留附牌净宽。
  const edge = wideDistance ? CONTENT_EDGE : 1.2
  const width = Math.max(4.1, exitBadgeWidth(config.suffix),
    placeRowWidth(places) + 2 * CONTENT_EDGE, shield + 2 * CONTENT_EDGE,
    arrowOnly ? 0 : distance + 1 + 0.4 + 2 * edge)
  const height = HEIGHT + extraHeight
  // E.209：无距离时斜箭头横向居中。
  const arrowCenter = arrowOnly ? width / 2 : left ? edge + 0.5 : width - edge - 0.5
  const label = [`出口 ${config.number}${config.suffix}`, config.places,
    arrowOnly ? '出口方向' : `${value} ${unit}`].join(' · ')
  return <GbSvg width={width} height={BOARD_TOP + height} label={label}>
    <ExitBadge
      width={width} number={config.number} suffix={config.suffix} left={left} fonts={fonts}
    />
    <g transform={`translate(0 ${BOARD_TOP * U})`}>
      <Board width={width} height={height} />
      {route && <Shield
        sign={route} roadSignList={roadSignList} x={width / 2} y={ROUTE_TOP}
        height={routeHeight} anchor="middle" fonts={fonts}
      />}
      <PlaceRow places={places} center={width / 2} y={PLACES_TOP + extraHeight} fonts={fonts} />
      <Distance
        value={value} unit={unit} x={left ? width - edge : edge} y={DISTANCE_TOP + extraHeight}
        anchor={left ? 'end' : 'start'} font={fonts.latin}
      />
      <DiagonalArrow center={arrowCenter} y={DISTANCE_TOP + extraHeight} left={left} />
    </g>
  </GbSvg>
}

export const exitPreview: SpecDefinition<Config> = {
  template: 'gb-exit-preview',
  label: '出口预告 / 出口方向（出口后道路有编号）',
  category: 'entrance-exit',
  gb: {
    code: '路42', figure: '图264、图266', drawing: 'E.208、E.212', clause: '9.3.8.1',
  },
  keywords: ['路43', '路46', '枢纽', '出口预告', '出口方向', '国标出口标识', '左出口'],
  plate: 'green',
  defaults: {
    number: 145, suffix: '', side: 'right', route: '', places: '如皋 海安', distance: '2km',
  },
  fields: [
    exitNumberField,
    exitSuffixField,
    exitSideField,
    {
      type: 'route', key: 'route', label: '道路编号牌', accept: ['ordinary-road', 'expressway'],
    },
    {
      type: 'text', key: 'places', label: '地名', max: 21, help: '一行显示 1–2 个地名，两个地名用空格分隔。',
    },
    {
      type: 'select', key: 'distance', label: '距出口',
      options: [
        ...previewDistances,
        {
          value: 'none', label: '无（出口方向，路43）',
        },
      ],
      help: '3 km 仅用于枢纽互通式立体交叉（路46）；选“无”即在出口处设置的出口方向标志（路43）。',
    },
  ],
  filenamePart: config => `${config.number}${config.suffix}_${config.places}_${config.distance}`,
  Render: ExitPreviewSign,
}
