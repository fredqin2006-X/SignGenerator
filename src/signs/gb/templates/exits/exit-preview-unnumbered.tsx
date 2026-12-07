import {
  Board, Distance, GbSvg, Han, Rect, U, distanceWidth, hanWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  FieldSpec, SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  BOARD_TOP, CONTENT_EDGE, DiagonalArrow, ExitBadge, NAME_GAP, PlaceRow,
  exitBadgeWidth, exitNumberField, exitSideField, exitSuffixField, placeRowWidth, previewDistances,
} from './_shared'

/**
 * 路44/45（9.3.8.1，图 265a)～d)，制作图例 E.210、E.211）。
 * 取 h=60 cm，沿用印刷总高 5.6h。白带终点为 0.1+0.5+1+0.5=2.1h。
 * 图 266 仅示有编号的枢纽预告；无编号的 3 km 版沿用 E.210 的底行（推定）。
 * 双行地名为扩展版式，按表 6 推定行距 0.3h，并把下面内容顺延 1.3h。
 * 城市快速路出口常不编号，出口编号牌可关闭；路名后的方位框沿用路31（E.196）的 1h 方框（扩展）。
 */
const ROAD_NAME_TOP = 0.6
const BAND_HEIGHT = 2.1
const PLACES_TOP = BAND_HEIGHT + 0.4
const DISTANCE_TOP = PLACES_TOP + 1 + 0.5
const HEIGHT = 5.6
const LINE_STEP = 1.3

interface Config extends Record<string, unknown> {
  showNumber: boolean
  number: number
  suffix: string
  side: 'left' | 'right'
  roadName: string
  direction: 'none' | '东' | '南' | '西' | '北'
  places: string
  secondLine: string
  distance: '3km' | '2km' | '1km' | '500m' | 'none'
}

function ExitPreviewUnnumberedSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  const left = config.side === 'left'
  const places = config.places.trim().split(/\s+/).slice(0, 2)
  const secondLine = config.secondLine.trim()
  const extraHeight = secondLine ? LINE_STEP : 0
  const direction = config.direction === 'none' ? '' : config.direction
  const arrowOnly = config.distance === 'none'
  const wideDistance = config.distance === '500m'
  const unit = wideDistance ? 'm' : 'km'
  const value = arrowOnly ? '' : config.distance.slice(0, -unit.length)
  const distance = distanceWidth(fonts.latin, value, unit)
  // E.210：500 m 版外移底行内容。E.211 无距离时箭头横向居中。
  const edge = wideDistance ? CONTENT_EDGE : 1.2
  const width = Math.max(4.1, placeRowWidth(places) + 2 * CONTENT_EDGE,
    hanWidth(secondLine, 1, NAME_GAP) + 2 * CONTENT_EDGE,
    hanWidth(config.roadName, 1, NAME_GAP) + (direction ? 1.2 : 0) + 2 * (0.1 + 1.3),
    config.showNumber ? exitBadgeWidth(config.suffix) : 0,
    distance + 1 + 0.4 + 2 * edge)
  const height = HEIGHT + extraHeight
  const arrowX = arrowOnly ? width / 2 : left ? edge + 0.5 : width - edge - 0.5
  const top = config.showNumber ? BOARD_TOP : 0
  const nameWidth = hanWidth(config.roadName, 1, NAME_GAP)
  const nameX = (width - nameWidth - (direction ? 1.2 : 0)) / 2
  const label = [config.showNumber && `出口 ${config.number}${config.suffix}`, config.roadName,
    direction, config.places, arrowOnly ? '出口方向' : `${value} ${unit}`].filter(Boolean).join(' · ')
  return <GbSvg width={width} height={top + height} label={label}>
    {config.showNumber && <ExitBadge
      width={width} number={config.number} suffix={config.suffix} left={left} fonts={fonts}
    />}
    <g transform={`translate(0 ${top * U})`}>
      <Board width={width} height={height} />
      <Rect x={0.1} y={0.1} width={width - 0.2} height={BAND_HEIGHT - 0.1} radius={0.3} />
      <Rect x={0.2} y={BAND_HEIGHT - 0.3} width={width - 0.4} height={0.3} />
      <Han
        text={config.roadName} x={nameX} y={ROAD_NAME_TOP} gap={NAME_GAP}
        font={fonts.han} fill={colors.plate}
      />
      {direction && <>
        <Rect
          x={nameX + nameWidth + 0.2} y={ROAD_NAME_TOP} width={1} height={1} fill={colors.plate}
        />
        <Han
          text={direction} x={nameX + nameWidth + 0.7} y={ROAD_NAME_TOP + 0.1} size={0.8}
          anchor="middle" font={fonts.han}
        />
      </>}
      <PlaceRow places={places} center={width / 2} y={PLACES_TOP} fonts={fonts} />
      {secondLine && <Han
        text={secondLine} x={width / 2} y={PLACES_TOP + LINE_STEP}
        gap={NAME_GAP} anchor="middle" font={fonts.han}
      />}
      {!arrowOnly && <Distance
        value={value} unit={unit} x={left ? width - edge : edge} y={DISTANCE_TOP + extraHeight}
        anchor={left ? 'end' : 'start'} font={fonts.latin}
      />}
      <DiagonalArrow center={arrowX} y={DISTANCE_TOP + extraHeight} left={left} />
    </g>
  </GbSvg>
}

export const exitPreviewUnnumbered: SpecDefinition<Config> = {
  template: 'gb-exit-preview-unnumbered',
  label: '出口预告 / 出口方向（出口后道路无编号）',
  category: 'entrance-exit',
  gb: {
    code: '路44', figure: '图265', drawing: 'E.210、E.211', clause: '9.3.8.1',
  },
  keywords: ['路45', '出口预告', '出口方向', '左出口', '无编号快速路出口预告', '城市快速路'],
  plate: 'green',
  defaults: {
    showNumber: true, number: 32, suffix: '', side: 'left', roadName: '前进路', direction: 'none',
    places: '广州 番禺', secondLine: '', distance: '2km',
  },
  fields: [
    {
      type: 'toggle', key: 'showNumber', label: '出口编号牌', help: '城市快速路出口未编号时关闭。',
    },
    {
      ...exitNumberField, when: config => Boolean(config.showNumber),
    } as FieldSpec,
    {
      ...exitSuffixField, when: config => Boolean(config.showNumber),
    } as FieldSpec,
    exitSideField,
    {
      type: 'text', key: 'roadName', label: '道路名称', max: 12,
    },
    {
      type: 'segmented', key: 'direction', label: '方位',
      options: [
        {
          value: 'none', label: '无',
        },
        ...['东', '南', '西', '北'].map(value => ({
          value, label: value,
        })),
      ],
    },
    {
      type: 'text', key: 'places', label: '地名', max: 21, help: '两个同排地名用空格分隔。',
    },
    {
      type: 'text', key: 'secondLine', label: '第二行地名', max: 10, allowEmpty: true,
    },
    {
      type: 'select',
      key: 'distance',
      label: '距出口',
      help: '3 km 仅用于枢纽互通式立体交叉。',
      options: [
        ...previewDistances,
        {
          value: 'none', label: '无（出口方向，路45）',
        },
      ],
    },
  ],
  filenamePart: config => `${config.showNumber ? `${config.number}${config.suffix}_` : ''}${config.roadName}`,
  Render: ExitPreviewUnnumberedSign,
}
