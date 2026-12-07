/**
 * 路71 ETC 车道指引（9.5.4，图 295，E.238），h 为 ETC 字高。
 */
import {
  Board, GbSvg, Han, Poly, Rect, U, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  EtcIcon,
} from './icons'

// E.238：版面 4.5h×6.7h，车道图区 3.7h×4h，距顶 0.6h。
const WIDTH = 4.5
const HEIGHT = 6.7
const ROAD_LEFT = 0.4
const ROAD_RIGHT = 4.1
const ROAD_TOP = 0.6

interface Config extends Record<string, unknown> {
  lanes: number
  etcLanes: number
}

function EtcLaneSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  const yellow = colors.resolve('yellow')
  const count = Math.min(config.lanes, config.etcLanes)
  const laneWidth = (ROAD_RIGHT - ROAD_LEFT) / config.lanes
  const half = Math.min(0.3, laneWidth * 0.33)
  const stem = half / 3
  return <GbSvg width={WIDTH} height={HEIGHT} label={`ETC 车道指引 ${count} 条 ETC 车道`}>
    <Board width={WIDTH} height={HEIGHT} />
    <Rect x={ROAD_LEFT} y={ROAD_TOP} width={0.1} height={4} />
    <path
      d="M410 60V245Q410 265 397 278L275 394Q260 409 260 426V460"
      transform={`scale(${U / 100})`}
      fill="none" stroke={colors.text} strokeWidth="10"
    />
    {Array.from({
      length: config.lanes - 1,
    }, (_, index) => <Rect
      key={index} x={ROAD_LEFT + (index + 1) * laneWidth - 0.075} y={1.3} width={0.15} height={0.9}
    />)}
    {Array.from({
      length: count,
    }, (_, index) => {
      const x = ROAD_LEFT + (index + 0.5) * laneWidth
      const bottom = index === 0 ? 3.75 : 2.58
      return <Poly
        key={index} fill={yellow}
        points={[
          [x, 0.68], [x + half, 0.68 + half], [x + half, 0.68 + 2 * half],
          [x + stem, 0.68 + half * 1.33], [x + stem, bottom],
          [x - stem, bottom], [x - stem, 0.68 + half * 1.33],
          [x - half, 0.68 + 2 * half], [x - half, 0.68 + half],
        ]}
      />
    })}
    <Han text="电子收费" x={0.6} y={4.15} size={0.4} gap={0.05} font={fonts.han} fill={yellow} />
    <EtcIcon x={0.36} y={4.35} size={2.5} fill={yellow} />
  </GbSvg>
}

export const etcLane: SpecDefinition<Config> = {
  template: 'gb-etc-lane',
  label: 'ETC 车道指引',
  category: 'facilities',
  gb: {
    code: '路71', figure: '图295', drawing: 'E.238', clause: '9.5.4',
  },
  keywords: ['电子不停车收费', '收费车道', 'ETC'],
  plate: 'green',
  defaults: {
    lanes: 4, etcLanes: 3,
  },
  fields: [
    {
      type: 'number',
      key: 'lanes',
      label: '收费车道数（图示）',
      help: '超过 5 条时，按 9.5.4 采用 5 条表示。',
      min: 1,
      max: 5,
      step: 1,
    },
    {
      type: 'number',
      key: 'etcLanes',
      label: '左侧 ETC 车道数',
      help: '图示从左起绘制，最多与收费车道总数相同。',
      min: 1,
      max: 5,
      step: 1,
    },
  ],
  Render: EtcLaneSign,
  filenamePart: config => `${Math.min(config.lanes, config.etcLanes)}车道`,
}
