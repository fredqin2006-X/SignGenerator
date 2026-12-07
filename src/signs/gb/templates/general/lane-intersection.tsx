import {
  Board, GbSvg, Han, Rect, U, hanWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  JunctionArrow, ROAD_PLATE_FIELD,
} from './_shared'

/**
 * 路4 车道式（8.3.2.2，图 208，制作图例 E.170），以地名字高为 h。
 * 双车道示例总宽 6.4h、总高 4h。左侧尺寸链给出 0.6h 上边距、
 * 0.3h 行间距、0.6h 下边距（边距从外缘计）。
 */
const HEIGHT = 4
const GAP = 0.2
const MIN_LANE_WIDTH = 3
const OUTER_EXTRA = 0.2
const ARROW_TOP = 1.9

type Direction = 'up' | 'left' | 'right'
type Lane = {
  id: string
  name: string
  direction: Direction
}

interface Config extends Record<string, unknown> {
  plate: 'blue' | 'green'
  lanes: Lane[]
}

function TurnArrow({
  x, direction,
}: { x: number; direction: 'left' | 'right' }) {
  const {
    text,
  } = useSignColors()
  // E.170：弯箭头占 1.5h 见方，右弯杆从下方弯向水平；左弯为其镜像。
  const transform = `translate(${x * U} ${ARROW_TOP * U}) scale(${direction === 'left' ? -1 : 1} 1)`
  return <path
    transform={transform}
    d="M-75 150v-45c0-43 25-68 62-68h32L-17 0h39l53 50-53 50h-39l36-35h-32c-21 0-34 14-34 40v45z"
    fill={text}
  />
}

function LaneIntersectionSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  // 外侧多留 0.2h，默认两列的文字和箭头中心位于 1.7h、4.7h。
  const laneWidth = Math.max(MIN_LANE_WIDTH,
    ...config.lanes.map(lane => hanWidth(lane.name, 1, GAP) + 0.8))
  const width = OUTER_EXTRA * 2 + laneWidth * config.lanes.length
  return <GbSvg width={width} height={HEIGHT} label="交叉路口预告 车道式">
    <Board width={width} height={HEIGHT} />
    {config.lanes.map((lane, index) => {
      const start = OUTER_EXTRA + index * laneWidth
      const center = start + laneWidth / 2
      return <g key={lane.id}>
        {index > 0 && [0.5, 1.7, 2.9].map(y => <Rect
          key={y} x={start - 0.1} y={y} width={0.2} height={0.6}
        />)}
        <Han text={lane.name} x={center} y={0.6} gap={GAP} anchor="middle" font={fonts.han} />
        {lane.direction === 'up'
          ? <JunctionArrow x={center} y={ARROW_TOP} />
          : <TurnArrow x={center} direction={lane.direction} />}
      </g>
    })}
  </GbSvg>
}

export const laneIntersection: SpecDefinition<Config> = {
  template: 'gb-lane-intersection',
  label: '车道式（交叉路口预告）',
  category: 'intersection',
  gb: {
    code: '路4', figure: '图208', drawing: 'E.170', clause: '8.3.2.2',
  },
  keywords: ['交叉路口', '车道', '分栏'],
  plate: 'blue',
  plateField: 'plate',
  defaults: {
    plate: 'blue',
    lanes: [
      {
        id: 'lane-1', name: '东莞', direction: 'up',
      },
      {
        id: 'lane-2', name: '深圳', direction: 'right',
      },
    ],
  },
  fields: [
    ROAD_PLATE_FIELD,
    {
      type: 'list',
      key: 'lanes',
      label: '车道（从左至右）',
      min: 2,
      max: 6,
      newItem: {
        name: '地名', direction: 'up',
      },
      itemLabel: (item, index) => `${index + 1} · ${item.name}`,
      item: [
        {
          type: 'text', key: 'name', label: '地名', max: 12,
        },
        {
          type: 'segmented',
          key: 'direction',
          label: '车道方向',
          options: [
            {
              value: 'left', label: '左转',
            },
            {
              value: 'up', label: '直行',
            },
            {
              value: 'right', label: '右转',
            },
          ],
        },
      ],
    },
  ],
  Render: LaneIntersectionSign,
  summary: config => config.lanes.map(lane => lane.name).join(' / '),
}
