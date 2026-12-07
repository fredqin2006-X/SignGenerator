import {
  Board, Divider, EXPRESSWAY_SHIELD_HEIGHT, FRAME_INSET, GbSvg, Han,
  Shield, findRoute, hanWidth, shieldWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  FieldSpec, SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  JunctionArrow, ROAD_PLATE_FIELD,
} from './_shared'
import {
  RailIcon,
} from './icons'

/**
 * 路3 堆叠式（8.3.2.2，图 207a)～b)，制作图例 E.169），以地名字高为 h。
 * E.169：行高 1.8h、行间线宽 0.1h，箭头宽 1h、总长 1.5h。
 */
const ROW_HEIGHT = 1.8
const RULE = 0.1
const ARROW_A = 1
const ARROW_LENGTH = 1.5

type Direction = 'up' | 'left' | 'right'
type Row = {
  id: string
  direction: Direction
  text: string
  route: string
  rail: boolean
}

interface Config extends Record<string, unknown> {
  plate: 'blue' | 'green'
  layout: 'basic' | 'rail'
  rows: Row[]
  railRows: Row[]
}

function StackedIntersectionSign({
  config, roadSignList,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const basic = config.layout === 'basic'
  const rows = basic ? config.rows : config.railRows
  const shieldHeight = config.plate === 'green' ? EXPRESSWAY_SHIELD_HEIGHT : 1
  const measured = rows.map((row, index) => {
    const right = row.direction === 'right'
    const up = row.direction === 'up'
    // E.169：a) 字距 0.4h，b) 顶行字距 0.2h、转向行 0.4h。
    const gap = !basic && up ? 0.2 : 0.4
    const inset = basic && index === 0 && !right ? 0.7 : 0.6
    const spacing = basic && right || !basic && up ? 0.4 : 0.8
    const route = findRoute(roadSignList, row.route)
    const textWidth = hanWidth(row.text, 1, gap)
    const routeWidth = route ? shieldWidth(route, shieldHeight, fonts) : 0
    const contentWidth = routeWidth + textWidth + (route && textWidth ? 0.3 : 0)
      + (row.rail ? 1 + (route || textWidth ? 0.3 : 0) : 0)
    const rowHeight = route ? Math.max(ROW_HEIGHT, shieldHeight + 0.8) : ROW_HEIGHT
    return {
      row, right, up, gap, inset, spacing, route, textWidth, routeWidth, contentWidth, rowHeight,
      width: inset + (up ? ARROW_A : ARROW_LENGTH) + spacing + contentWidth
        + (basic && right ? 0.7 : inset),
    }
  })
  const height = 2 * FRAME_INSET + (rows.length - 1) * RULE
    + measured.reduce((total, row) => total + row.rowHeight, 0)
  const width = Math.max(basic ? 5.6 : 7.3, ...measured.map(row => row.width))

  return <GbSvg width={width} height={height} label="交叉路口预告 堆叠式">
    <Board width={width} height={height} />
    {measured.map(({
      row, right, up, gap, inset, spacing, route, textWidth, routeWidth, contentWidth, rowHeight,
    }, index) => {
      const top = FRAME_INSET + measured.slice(0, index)
        .reduce((y, previous) => y + previous.rowHeight + RULE, 0)
      const center = top + rowHeight / 2
      const ruleY = top - RULE / 2
      const textStart = right ? width - inset - ARROW_LENGTH - spacing - contentWidth
        : inset + (up ? ARROW_A : ARROW_LENGTH) + spacing
      const textX = textStart + routeWidth + (route && textWidth ? 0.3 : 0)
      return <g key={row.id}>
        {index > 0 && <Divider
          x1={FRAME_INSET} x2={width - FRAME_INSET} width={RULE}
          y1={ruleY} y2={ruleY}
        />}
        <JunctionArrow
          x={right ? width - inset : inset + (up ? ARROW_A / 2 : 0)}
          y={up ? center - 0.55 : center}
          direction={row.direction}
        />
        {route && <Shield
          sign={route} roadSignList={roadSignList} x={textStart}
          y={center - shieldHeight / 2} height={shieldHeight} fonts={fonts}
        />}
        <Han text={row.text} x={textX} y={center - 0.5} gap={gap} font={fonts.han} />
        {row.rail && <RailIcon
          x={textX + textWidth + (route || textWidth ? 0.3 : 0)} y={center - 0.5}
        />}
      </g>
    })}
  </GbSvg>
}

const rowFields: FieldSpec[] = [
  {
    type: 'segmented',
    key: 'direction',
    label: '方向',
    options: [
      {
        value: 'up', label: '直行',
      },
      {
        value: 'left', label: '向左',
      },
      {
        value: 'right', label: '向右',
      },
    ],
  },
  {
    type: 'text', key: 'text', label: '地名', max: 12, allowEmpty: true,
  },
  {
    type: 'route', key: 'route', label: '编号牌（可选）',
  },
  {
    type: 'toggle', key: 'rail', label: '轨道交通符号',
  },
]

const newRow = {
  direction: 'up', text: '地名', route: '', rail: false,
} as const

export const stackedIntersection: SpecDefinition<Config> = {
  template: 'gb-stacked-intersection',
  label: '堆叠式（交叉路口预告）',
  category: 'intersection',
  gb: {
    code: '路3', figure: '图207', drawing: 'E.169', clause: '8.3.2.2',
  },
  keywords: ['交叉路口', '堆叠', '分行'],
  plate: 'blue',
  plateField: 'plate',
  defaults: {
    plate: 'blue',
    layout: 'basic',
    rows: [
      {
        ...newRow, id: 'stack-1', text: '大厂',
      },
      {
        ...newRow, id: 'stack-2', direction: 'right', text: '燕郊',
      },
    ],
    railRows: [
      {
        ...newRow, id: 'rail-1', text: '学府路', rail: true,
      },
      {
        ...newRow, id: 'rail-2', direction: 'left', text: '公滨路',
      },
      {
        ...newRow, id: 'rail-3', direction: 'right', text: '黄河路',
      },
    ],
  },
  fields: [
    ROAD_PLATE_FIELD,
    {
      type: 'segmented',
      key: 'layout',
      label: '版式',
      options: [
        {
          value: 'basic', label: '图207 a)',
        },
        {
          value: 'rail', label: '图207 b)',
        },
      ],
    },
    ...(['rows', 'railRows'] as const).map((key): FieldSpec => ({
      type: 'list', key, label: '指路行', min: 2, max: 6, item: rowFields, newItem: newRow,
      when: config => config.layout === (key === 'rows' ? 'basic' : 'rail'),
      itemLabel: (item, index) => `${index + 1} · ${item.text || '指路行'}`,
    })),
  ],
  Render: StackedIntersectionSign,
  summary: config => (config.layout === 'basic' ? config.rows : config.railRows)
    .map(row => row.text).filter(Boolean).join(' / '),
}
