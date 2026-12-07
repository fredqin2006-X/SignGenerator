import {
  Board, Divider, EXPRESSWAY_SHIELD_HEIGHT, GbSvg, Han, Shield,
  findRoute, hanWidth, shieldWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  EntranceRow, entranceFields, entranceRowWidth, type EntranceDirection,
} from './_shared'

/** 路32（9.3.1，图253a–f，E.197）。取 h = 60 cm，编号牌高 100 cm。 */
const SHIELD_HEIGHT = EXPRESSWAY_SHIELD_HEIGHT
const TOP = 0.6
const PLACE_Y = TOP + SHIELD_HEIGHT + 0.4
// E.197d–f：地名分两列，行距 0.4h，分隔线宽 0.2h。
const ROW_STEP = 1.4

interface Config extends Record<string, unknown> {
  route: string
  route2: string
  layout: 'common' | 'separate'
  place: string
  place2: string
  leftTop: string
  leftBottom: string
  rightTop: string
  rightBottom: string
  direction: EntranceDirection
  distance: number
}

function EntrancePreviewOverlap({
  config, roadSignList,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const separate = config.layout === 'separate'
  const destinations = separate
    ? [[config.leftTop, config.leftBottom], [config.rightTop, config.rightBottom]]
    : [[config.place], [config.place2]]
  const routes = [findRoute(roadSignList, config.route), findRoute(roadSignList, config.route2)]
  const shieldGap = separate ? 0.4 : 0.3
  const routeWidths = routes.map(route => route ? shieldWidth(route, SHIELD_HEIGHT, fonts) : 0)
  const shieldSpan = 2 * Math.max(...routeWidths) + shieldGap
  const columnWidth = Math.max(...destinations.flat().map(text => hanWidth(text)))
  // 以印刷总宽 6h / 6.4h 为下限，按实际编号牌和最长地名扩展。
  const width = Math.max(
    separate ? 6.4 : 6,
    config.direction === 'up' ? entranceRowWidth(fonts, config.distance) : 0,
    shieldSpan + (separate ? 1.8 : 2.2),
    2 * columnWidth + (separate ? 1.6 : 1.8),
  )
  const bottomY = PLACE_Y + 1 + (separate ? ROW_STEP + 0.1 : 0)
  const height = bottomY + 2
  return <GbSvg width={width} height={height} label="两条高速公路路段重合的入口预告">
    <Board width={width} height={height} />
    {routes.map((route, index) => route && <Shield
      key={index} sign={route} roadSignList={roadSignList}
      x={width / 2 + (index === 0 ? -shieldGap / 2 : shieldGap / 2)}
      y={TOP} height={SHIELD_HEIGHT} anchor={index === 0 ? 'end' : 'start'} fonts={fonts}
    />)}
    {destinations.map((places, column) => places.map((text, row) => <Han
      key={`${column}-${row}`} text={text}
      x={separate ? width * (column === 0 ? 0.25 : 0.75) : width / 2 + (column === 0 ? -0.3 : 0.3)}
      y={PLACE_Y + row * ROW_STEP}
      anchor={separate ? 'middle' : column === 0 ? 'end' : 'start'} font={fonts.han}
    />))}
    {separate && <Divider
      x1={width / 2} x2={width / 2} y1={PLACE_Y - 0.1} y2={bottomY} width={0.2}
    />}
    <EntranceRow
      width={width} y={bottomY} direction={config.direction} distance={config.distance}
    />
  </GbSvg>
}

const commonPlaces = (config: Record<string, unknown>) => config.layout === 'common'
const separatePlaces = (config: Record<string, unknown>) => config.layout === 'separate'

export const entrancePreviewOverlap: SpecDefinition<Config> = {
  template: 'gb-entrance-preview-overlap',
  label: '两条高速公路路段重合的入口预告',
  category: 'entrance-exit',
  gb: {
    code: '路32', figure: '图253', drawing: 'E.197', clause: '9.3.1',
  },
  keywords: ['重合路段', '高速入口'],
  plate: 'green',
  defaults: {
    route: '', route2: '', layout: 'common',
    place: '天津', place2: '济南', leftTop: '南通', leftBottom: '苏州', rightTop: '信阳', rightBottom: '武汉',
    direction: 'up', distance: 500,
  },
  fields: [
    {
      type: 'route', key: 'route', label: '左侧编号牌', accept: ['expressway'],
    },
    {
      type: 'route', key: 'route2', label: '右侧编号牌', accept: ['expressway'],
    },
    {
      type: 'segmented',
      key: 'layout',
      label: '地名布局',
      options: [
        {
          value: 'common', label: '共同指引',
        },
        {
          value: 'separate', label: '分列指引',
        },
      ],
    },
    {
      type: 'text', key: 'place', label: '左侧地名', max: 8, when: commonPlaces,
    },
    {
      type: 'text', key: 'place2', label: '右侧地名', max: 8, when: commonPlaces,
    },
    {
      type: 'text', key: 'leftTop', label: '左列第一行', max: 8, when: separatePlaces,
    },
    {
      type: 'text', key: 'leftBottom', label: '左列第二行', max: 8, when: separatePlaces,
    },
    {
      type: 'text', key: 'rightTop', label: '右列第一行', max: 8, when: separatePlaces,
    },
    {
      type: 'text', key: 'rightBottom', label: '右列第二行', max: 8, when: separatePlaces,
    },
    ...entranceFields,
  ],
  Render: EntrancePreviewOverlap,
}
