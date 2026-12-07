import {
  Board, GbSvg,
} from '@/signs/gb/kit'
import type {
  SpecDefinition,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  ManualTollIcon,
} from './icons'

/** 路73（9.5.5，图296b，E.240）。h 为制作图例的基准单位，本牌没有文字。 */
const WIDTH = 5
const HEIGHT = 2.5
// E.240：图形框宽 1.6h、高 1.5h，四周以标志中心对称布置。
const ICON_SIZE = 1.6

function ManualTollLaneSign() {
  const {
    text,
  } = useSignColors()
  return <GbSvg width={WIDTH} height={HEIGHT} label="人工收费车道">
    <Board width={WIDTH} height={HEIGHT} />
    <ManualTollIcon x={(WIDTH - ICON_SIZE) / 2} y={0.5} size={ICON_SIZE} fill={text} />
  </GbSvg>
}

export const manualTollLane: SpecDefinition = {
  template: 'gb-manual-toll-lane',
  label: '人工收费车道',
  category: 'facilities',
  gb: {
    code: '路73', figure: '图296b', drawing: 'E.240', clause: '9.5.5',
  },
  keywords: ['人工收费', '收费窗口'],
  plate: 'yellow',
  defaults: {
  },
  fields: [],
  Render: ManualTollLaneSign,
}
