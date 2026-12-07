import {
  Board, EXPRESSWAY_SHIELD_HEIGHT, GbArrow, GbSvg, Han, Shield,
  findRoute, hanWidth, shieldWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  FieldSpec, ListField, SpecSignProps,
} from '@/signs/gb/types'

import {
  CardinalBox, cardinalField, type Cardinal,
} from './_shared'

interface PlaceRow {
  id: string
  place: string
  direction: 'up-left' | 'up-right'
  route?: string
  cardinal?: Cardinal
}

export interface PlaceConfig extends Record<string, unknown> {
  rows: PlaceRow[]
}

type Variant = 'place' | 'route' | 'cardinal'

export function placeRowsField(variant: Variant): ListField {
  const item: FieldSpec[] = [
    {
      type: 'text', key: 'place', label: '地名', max: 10,
    },
    {
      type: 'segmented',
      key: 'direction',
      label: '指引方向',
      options: [
        {
          value: 'up-left', label: '左上',
        },
        {
          value: 'up-right', label: '右上',
        },
      ],
    },
  ]
  if (variant !== 'place') { item.push({
    type: 'route', key: 'route', label: '高速编号牌', accept: ['expressway'],
  }) }
  if (variant === 'cardinal') { item.push(cardinalField) }
  return {
    type: 'list',
    key: 'rows',
    label: '分岔地点',
    min: 1,
    max: 4,
    item,
    newItem: {
      place: '济南',
      direction: 'up-right',
      ...variant !== 'place' ? {
        route: '',
      } : {
      },
      ...variant === 'cardinal' ? {
        cardinal: '南',
      } : {
      },
    },
    itemLabel: row => String(row.place),
  }
}

const SIDES = ['up-left', 'up-right'] as const
const GAP = 0.2
const EDGE = 0.6
const ARROW_COLUMN = 1.1
const COLUMN_GAP = 0.5
const SHIELD_HEIGHT = EXPRESSWAY_SHIELD_HEIGHT

/** E.198–E.200：左右分岔各一块牌。扩展多行时，同向地点在该侧按列表顺序向下排列。 */
export function PlaceBoards({
  config, roadSignList, variant,
}: SpecSignProps<PlaceConfig> & { variant: Variant }) {
  const fonts = useGbFonts()
  const hasHeading = variant !== 'place'
  const boards = SIDES.map((direction) => {
    const rows = config.rows.filter(row => row.direction === direction).map((row) => {
      const route = hasHeading ? findRoute(roadSignList, row.route) : undefined
      return {
        ...row, route,
        routeWidth: route ? shieldWidth(route, SHIELD_HEIGHT, fonts) : 0,
      }
    })
    return {
      direction, rows,
      width: Math.max(5, ...rows.map((row) => {
        const contentWidth = Math.max(hanWidth(row.place, 1, GAP), row.routeWidth)
        return 2 * EDGE + ARROW_COLUMN + COLUMN_GAP + contentWidth
      })),
    }
  }).filter(board => board.rows.length > 0)

  // 单行以印刷总高为准（E.198 取 2.5h，E.199 / E.200 取 4.5h）。
  // 多行在同侧延续对应图例的行块，并留至少 0.3h 行距。
  const rowHeight = hasHeading ? 3.3 : 1
  const singleHeight = hasHeading ? 4.5 : 2.5
  const rowStep = rowHeight + 0.3
  const boardGap = 0.4
  const width = boards.reduce((sum, board) => sum + board.width, 0) + boardGap * (boards.length - 1)
  const height = singleHeight + (Math.max(...boards.map(board => board.rows.length)) - 1) * rowStep

  return <GbSvg width={width} height={height} label={config.rows.map(row => row.place).join('、')}>
    {boards.map(({
      direction, rows, width: boardWidth,
    }, boardIndex) => {
      const x = boardIndex ? boards[0].width + boardGap : 0
      const left = direction === 'up-left'
      const arrowX = x + (left ? EDGE : boardWidth - EDGE)
      const textX = x + (left
        ? EDGE + ARROW_COLUMN + COLUMN_GAP + (boardWidth - 2 * EDGE - ARROW_COLUMN - COLUMN_GAP) / 2
        : EDGE + (boardWidth - 2 * EDGE - ARROW_COLUMN - COLUMN_GAP) / 2)
      return <g key={direction}>
        <Board x={x} width={boardWidth} height={height} />
        {rows.map((row, index) => {
          const y = index * rowStep
          const arrowY = hasHeading ? variant === 'cardinal' ? 2.3 : 1.6 : 0.65
          return <g key={row.id}>
            {row.route && <Shield
              sign={row.route} roadSignList={roadSignList} x={textX} y={y + EDGE}
              height={SHIELD_HEIGHT} anchor="middle" fonts={fonts}
            />}
            {variant === 'cardinal' && row.cardinal && <CardinalBox
              x={x + (left ? 1.1 : boardWidth - 2.1)} y={y + EDGE} text={row.cardinal}
            />}
            <Han
              text={row.place} x={textX} y={y + (hasHeading ? 2.9 : 0.75)}
              gap={GAP} anchor="middle" font={fonts.han}
            />
            <GbArrow x={arrowX} y={y + arrowY} a={0.8} shaft={0.95} direction={direction} />
          </g>
        })}
      </g>
    })}
  </GbSvg>
}
