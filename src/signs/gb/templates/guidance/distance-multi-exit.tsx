import {
  Board, Distance, Divider, EXPRESSWAY_SHIELD_HEIGHT, GbArrow, GbSvg, Han, Latin, Rect, Shield,
  distanceWidth, findRoute, hanWidth, latinWidth, shieldWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

/** 路39（9.3.6，图261a、b，E.205）。取 h = 60 cm，编号牌和蓝底地名条高 100 cm。 */
const EDGE = 0.6
const TALL = EXPRESSWAY_SHIELD_HEIGHT

interface Config extends Record<string, unknown> {
  layout: 'distances' | 'count'
  city: string
  exits: number
  rows: Array<{
    id: string
    place: string
    distance: number
    direction: 'none' | 'up-left' | 'up-right'
    roadLabel: boolean
    route: string
  }>
}

function DistanceMultiExit({
  config, roadSignList,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  if (config.layout === 'count') {
    // E.205a：按印刷总尺寸 5.8h × 4.1h，分隔线 0.1h。
    const value = String(config.exits)
    const digit = latinWidth(fonts.latin, value)
    const lineWidth = digit + 0.2 + hanWidth('个出口', 1, 0.2)
    const width = Math.max(5.8, 2 * EDGE + Math.max(hanWidth(config.city, 1, 0.2), lineWidth))
    const x = (width - lineWidth) / 2
    return <GbSvg width={width} height={4.1} label={`${config.city} ${value} 个出口`}>
      <Board width={width} height={4.1} />
      <Han text={config.city} x={width / 2} y={0.6} gap={0.2} anchor="middle" font={fonts.han} />
      <Divider x1={0.2} x2={width - 0.2} y1={2.05} y2={2.05} />
      <Latin text={value} x={x} y={2.5} font={fonts.latin} />
      <Han text="个出口" x={x + digit + 0.2} y={2.5} gap={0.2} font={fonts.han} />
    </GbSvg>
  }

  const rows = config.rows.map((row) => {
    const route = findRoute(roadSignList, row.route)
    const textWidth = hanWidth(row.place)
    const labelWidth = row.roadLabel ? Math.max(3.6, textWidth + 0.4) : textWidth
    return {
      ...row, route, labelWidth,
      height: route || row.roadLabel ? TALL : 1,
      routeWidth: route ? shieldWidth(route, TALL, fonts) + 0.3 : 0,
    }
  })
  const labelWidth = Math.max(...rows.map(row => row.labelWidth + row.routeWidth))
  const distanceColumn = Math.max(3.2, ...rows.map(row => distanceWidth(fonts.latin, String(row.distance), 'km')))
  const arrowColumn = rows.some(row => row.direction !== 'none') ? 1.1 : 0
  const width = Math.max(9, 2 * EDGE + labelWidth + 0.3 + distanceColumn + arrowColumn)
  // E.205b：默认三行高 6.3h；保留两块高牌与普通行的高度差，剩余高度分给行间。
  const gap = (6.3 - 2 * EDGE - 2 * TALL - 1) / 2
  const height = rows.reduce((total, row) => total + row.height, 2 * EDGE + gap * (rows.length - 1))
  const distanceX = width - EDGE - arrowColumn

  return <GbSvg width={width} height={height} label="城市区域多个出口时地点距离">
    <Board width={width} height={height} />
    {rows.map((row, index) => {
      const y = rows.slice(0, index).reduce((top, item) => top + item.height + gap, EDGE)
      const textY = y + (row.height - 1) / 2
      const labelX = EDGE + row.routeWidth
      return <g key={row.id}>
        {row.route && <Shield
          sign={row.route} roadSignList={roadSignList} x={EDGE} y={y} height={TALL} fonts={fonts}
        />}
        {row.roadLabel && <>
          <Rect x={labelX} y={y} width={row.labelWidth} height={TALL} radius={0.12} />
          <Rect
            x={labelX + 0.08} y={y + 0.08} width={row.labelWidth - 0.16} height={TALL - 0.16}
            radius={0.05} fill={colors.resolve('blue')}
          />
        </>}
        <Han
          text={row.place} x={labelX + (row.roadLabel ? row.labelWidth / 2 : 0)} y={textY}
          anchor={row.roadLabel ? 'middle' : 'start'} font={fonts.han}
        />
        <Distance value={String(row.distance)} unit="km" x={distanceX} y={textY} anchor="end" font={fonts.latin} />
        {row.direction !== 'none' && <GbArrow
          x={distanceX + (row.direction === 'up-left' ? 0.25 : 1.1)}
          y={textY + 0.1} a={0.6} shaft={0.65} direction={row.direction}
        />}
      </g>
    })}
  </GbSvg>
}

export const distanceMultiExit: SpecDefinition<Config> = {
  template: 'gb-distance-multi-exit',
  label: '城市区域多个出口时地点距离',
  category: 'distance',
  gb: {
    code: '路39', figure: '图261', drawing: 'E.205', clause: '9.3.6',
  },
  keywords: ['城区', '多个出口', '地点距离'],
  plate: 'green',
  defaults: {
    layout: 'distances', city: '苏州城区', exits: 5,
    rows: [
      {
        id: 'renmin', place: '人民路', distance: 7, direction: 'none', roadLabel: true, route: '',
      },
      {
        id: 'donghuan', place: '东环路', distance: 17, direction: 'none', roadLabel: true, route: '',
      },
      {
        id: 'suzhou', place: '苏州新区', distance: 30, direction: 'none', roadLabel: false, route: '',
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
          value: 'distances', label: '地点距离',
        },
        {
          value: 'count', label: '出口数量',
        },
      ],
    },
    {
      type: 'text', key: 'city', label: '城区名称', max: 10, when: config => config.layout === 'count',
    },
    {
      type: 'number', key: 'exits', label: '出口数量', min: 2, max: 99, step: 1, when: config => config.layout === 'count',
    },
    {
      type: 'list',
      key: 'rows',
      label: '地点距离',
      min: 1,
      max: 3,
      when: config => config.layout === 'distances',
      newItem: {
        place: '苏州新区', distance: 30, direction: 'none', roadLabel: false, route: '',
      },
      itemLabel: row => String(row.place),
      item: [
        {
          type: 'text', key: 'place', label: '地点或道路名', max: 10,
        },
        {
          type: 'number', key: 'distance', label: '距离', min: 1, max: 9999, step: 1, unit: 'km',
        },
        {
          type: 'toggle', key: 'roadLabel', label: '蓝底道路名牌',
        },
        {
          type: 'route', key: 'route', label: '附加编号牌',
        },
        {
          type: 'select',
          key: 'direction',
          label: '箭头',
          options: [
            {
              value: 'none', label: '无',
            },
            {
              value: 'up-left', label: '左上',
            },
            {
              value: 'up-right', label: '右上',
            },
          ],
        },
      ],
    },
  ],
  Render: DistanceMultiExit,
}
