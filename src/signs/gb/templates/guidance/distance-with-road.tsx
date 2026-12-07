import {
  Board, Distance, Divider, EXPRESSWAY_SHIELD_HEIGHT, GbSvg, Han, Shield, distanceWidth, findRoute,
  hanWidth, shieldWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  ListField, SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

/** 路40（9.3.6.4，图262a、b，E.206）。取 h = 60 cm，编号牌高 100 cm。 */
const ROUTE_HEIGHT = EXPRESSWAY_SHIELD_HEIGHT
const EDGE = 0.6
const ROW_GAP = 0.4
const ROUTE_GAP = 0.3
const GROUP_GAP = 0.9

interface PlaceDistance {
  id: string
  place: string
  distance: number
  direction: 'current' | 'next'
  route: string
}

interface Config extends Record<string, unknown> {
  layout: 'side' | 'overlap'
  route2: string
  rows: PlaceDistance[]
  overlapRows: PlaceDistance[]
}

function DistanceWithRoad({
  config, roadSignList,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const overlap = config.layout === 'overlap'
  const rows = overlap ? config.overlapRows : config.rows
  const groups = (['current', 'next'] as const).map((direction) => {
    const groupRows = rows.filter(row => row.direction === direction)
    const header = overlap && direction === 'current'
    const bands: Array<{ reference: string; rows: PlaceDistance[] }> = []
    // 连续同编号的地名共用一块牌；留空的后续行沿用本区上一行的引用。
    for (const row of groupRows) {
      const previous = bands.at(-1)
      const reference = row.route || previous?.reference || ''
      if (previous && reference === previous.reference) {
        previous.rows.push(row)
      } else {
        bands.push({
          reference, rows: [row],
        })
      }
    }
    const metrics = bands.map((band) => {
      const route = findRoute(roadSignList, band.reference)
      const showOnSide = !header || band !== bands[0]
      const width = route && showOnSide ? shieldWidth(route, ROUTE_HEIGHT, fonts) : 0
      const textHeight = band.rows.length * (1 + ROW_GAP) - ROW_GAP
      return {
        ...band, route, width, textHeight,
        height: Math.max(width ? ROUTE_HEIGHT : 1, textHeight),
      }
    })
    const headerRefs = header ? [metrics[0]?.route, findRoute(roadSignList, config.route2)] : []
    const headerRoutes = headerRefs.flatMap(route => route ? [{
      route, width: shieldWidth(route, ROUTE_HEIGHT, fonts),
    }] : [])
    const headerWidth = headerRoutes.reduce((sum, route) => sum + route.width, 0)
      + ROUTE_GAP * Math.max(0, headerRoutes.length - 1)
    const headerHeight = header ? ROUTE_HEIGHT + 0.4 : 0
    const height = metrics.reduce((sum, band) => sum + band.height, headerHeight)
      + ROW_GAP * Math.max(0, metrics.length - 1)
    return {
      direction, metrics, headerRoutes, headerWidth, headerHeight, height,
    }
  }).filter(group => group.metrics.length > 0)

  const routeColumn = Math.max(
    overlap ? 1 - ROUTE_GAP : 0,
    ...groups.flatMap(group => group.metrics.map(band => band.width)),
  )
  const placeWidth = Math.max(...rows.map(row => hanWidth(row.place, 1, 0.2)))
  const distanceColumn = Math.max(3.2, ...rows.map(row => distanceWidth(fonts.latin, String(row.distance), 'km')))
  // E.206 无印刷总尺寸；以 2h 数字框、0.2h 间隙及 1h 单位框为距离列基准，按实际内容拓宽。
  const width = Math.max(
    2 * EDGE + (routeColumn ? routeColumn + ROUTE_GAP : 0) + placeWidth + 0.3 + distanceColumn,
    ...groups.map(group => group.headerWidth + 2 * EDGE),
  )
  const height = groups.reduce((sum, group) => sum + group.height, 2 * EDGE)
    + GROUP_GAP * (groups.length - 1)

  return <GbSvg width={width} height={height} label="同时指引前方到达道路上的地点距离">
    <Board width={width} height={height} />
    {groups.map((group, groupIndex) => {
      const y = EDGE + (groupIndex ? groups[0].height + GROUP_GAP : 0)
      const dividerY = y - GROUP_GAP / 2
      return <g key={group.direction}>
        {groupIndex > 0 && <Divider x1={EDGE} x2={width - EDGE} y1={dividerY} y2={dividerY} />}
        {group.headerRoutes.map(({
          route,
        }, index) => <Shield
          key={index} sign={route} roadSignList={roadSignList}
          x={(width - group.headerWidth) / 2 + group.headerRoutes.slice(0, index)
            .reduce((sum, item) => sum + item.width + ROUTE_GAP, 0)}
          y={y} height={ROUTE_HEIGHT} fonts={fonts}
        />)}
        {group.metrics.map((band, bandIndex) => {
          const bandY = y + group.headerHeight + group.metrics.slice(0, bandIndex)
            .reduce((sum, item) => sum + item.height + ROW_GAP, 0)
          const placeX = group.headerHeight && bandIndex === 0 ? EDGE + 1
            : EDGE + (routeColumn ? routeColumn + ROUTE_GAP : 0)
          return <g key={band.rows[0].id}>
            {band.route && band.width > 0 && <Shield
              sign={band.route} roadSignList={roadSignList} x={EDGE}
              y={bandY + (band.height - ROUTE_HEIGHT) / 2} height={ROUTE_HEIGHT} fonts={fonts}
            />}
            {band.rows.map((row, index) => {
              const textY = bandY + (band.height - band.textHeight) / 2 + index * (1 + ROW_GAP)
              return <g key={row.id}>
                <Han text={row.place} x={placeX} y={textY} gap={0.2} font={fonts.han} />
                <Distance
                  value={String(row.distance)} unit="km" x={width - EDGE} y={textY} anchor="end" font={fonts.latin}
                />
              </g>
            })}
          </g>
        })}
      </g>
    })}
  </GbSvg>
}

const rowsField: ListField = {
  type: 'list',
  key: 'rows',
  label: '地点距离',
  min: 1,
  max: 3,
  newItem: {
    place: '南京', distance: 115, direction: 'next', route: '',
  },
  itemLabel: row => String(row.place),
  item: [
    {
      type: 'text', key: 'place', label: '地名', max: 10,
    },
    {
      type: 'number', key: 'distance', label: '距离', min: 1, max: 9999, step: 1, unit: 'km',
    },
    {
      type: 'select',
      key: 'direction',
      label: '指引道路',
      options: [
        {
          value: 'current', label: '当前道路',
        },
        {
          value: 'next', label: '前方到达道路',
        },
      ],
    },
    {
      type: 'route', key: 'route', label: '编号牌', help: '同区内留空的后续行沿用上一行编号牌。',
    },
  ],
}

export const distanceWithRoad: SpecDefinition<Config> = {
  template: 'gb-distance-with-road',
  label: '同时指引前方到达道路上的地点距离',
  category: 'distance',
  gb: {
    code: '路40', figure: '图262', drawing: 'E.206', clause: '9.3.6.4',
  },
  keywords: ['道路距离', '当前道路', '到达道路'],
  plate: 'green',
  defaults: {
    layout: 'side', route2: '',
    rows: [
      {
        id: 'nantong', place: '南通', distance: 25, direction: 'current', route: '',
      },
      {
        id: 'yangzhou', place: '扬州', distance: 92, direction: 'next', route: '',
      },
      {
        id: 'nanjing', place: '南京', distance: 115, direction: 'next', route: '',
      },
    ],
    overlapRows: [
      {
        id: 'yanghou', place: '洋后', distance: 8, direction: 'current', route: '',
      },
      {
        id: 'quzhou', place: '衢州', distance: 112, direction: 'next', route: '',
      },
      {
        id: 'fuzhou', place: '福州', distance: 215, direction: 'next', route: '',
      },
    ],
  },
  fields: [
    {
      type: 'segmented',
      key: 'layout',
      label: '图示',
      options: [
        {
          value: 'side', label: '编号牌在左',
        },
        {
          value: 'overlap', label: '重合编号牌在上',
        },
      ],
    },
    {
      ...rowsField, when: config => config.layout === 'side',
    },
    {
      ...rowsField, key: 'overlapRows', when: config => config.layout === 'overlap',
    },
    {
      type: 'route', key: 'route2', label: '当前道路第二编号牌', when: config => config.layout === 'overlap',
    },
  ],
  Render: DistanceWithRoad,
}
