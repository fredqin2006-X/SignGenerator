import {
  Board, EXPRESSWAY_SHIELD_HEIGHT, GbSvg, Han, Shield, findRoute, hanWidth, shieldWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  CardinalBox, EntranceRow, cardinalField, entranceFields, entranceRowWidth,
  type Cardinal, type EntranceDirection,
} from './_shared'

/** 路30（9.3.1，图251a–c，E.195）。取 h = 60 cm，使用 100 cm 高编号牌。 */
const SHIELD_HEIGHT = EXPRESSWAY_SHIELD_HEIGHT
// E.195：总宽取印刷 6h，5.6h 底链是边框内宽；顶部 0.2h + 0.4h，牌下再留 0.4h。
const TOP = 0.6
const GAP = 0.2
const PLACE_Y = TOP + SHIELD_HEIGHT + 0.4

interface Config extends Record<string, unknown> {
  route: string
  cardinal: Cardinal
  place: string
  direction: EntranceDirection
  distance: number
}

function EntrancePreviewOne({
  config, roadSignList,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const route = findRoute(roadSignList, config.route)
  const routeWidth = route ? shieldWidth(route, SHIELD_HEIGHT, fonts) : 0
  const headingWidth = route ? routeWidth + GAP + 1 : 1
  const destination = `${config.place}方向`
  const width = Math.max(
    config.direction === 'up' ? entranceRowWidth(fonts, config.distance) : 6,
    hanWidth(destination, 1, GAP) + 1.4,
    headingWidth + 2.6,
  )
  const height = PLACE_Y + 1 + 1.8 + 0.2
  const headingX = (width - headingWidth) / 2
  return <GbSvg width={width} height={height} label={`${destination}入口预告`}>
    <Board width={width} height={height} />
    {route && <Shield
      sign={route} roadSignList={roadSignList} x={headingX} y={TOP}
      height={SHIELD_HEIGHT} fonts={fonts}
    />}
    <CardinalBox
      x={headingX + (route ? routeWidth + GAP : 0)}
      y={TOP + (SHIELD_HEIGHT - 1) / 2}
      text={config.cardinal}
    />
    <Han text={destination} x={width / 2} y={PLACE_Y} gap={GAP} anchor="middle" font={fonts.han} />
    <EntranceRow
      width={width} y={PLACE_Y + 1} direction={config.direction} distance={config.distance}
    />
  </GbSvg>
}

export const entrancePreviewOne: SpecDefinition<Config> = {
  template: 'gb-entrance-preview-one',
  label: '入口预告（进入后 1 个方向）',
  category: 'entrance-exit',
  gb: {
    code: '路30', figure: '图251', drawing: 'E.195', clause: '9.3.1',
  },
  keywords: ['高速', '入口', '单方向'],
  plate: 'green',
  defaults: {
    route: '', cardinal: '南', place: '梅州', direction: 'up', distance: 500,
  },
  fields: [
    {
      type: 'route', key: 'route', label: '高速编号牌', accept: ['expressway'],
    },
    cardinalField,
    {
      type: 'text', key: 'place', label: '地名', max: 8,
    },
    ...entranceFields,
  ],
  Render: EntrancePreviewOne,
  filenamePart: config => config.place,
}
