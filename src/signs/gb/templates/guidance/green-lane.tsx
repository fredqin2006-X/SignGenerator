import {
  Board, GbSvg, Han, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition,
} from '@/signs/gb/types'

/** 路74（9.5.5，图296c，E.241）。以固定文字“绿色通道”的字高为 h。 */
const WIDTH = 5.5
const HEIGHT = 2.2
// E.241：四个 1h 字格，间距 0.1h，衬边与边框内侧留白 0.4h。
const TEXT_Y = 0.6

function GreenLaneSign() {
  const {
    han,
  } = useGbFonts()
  return <GbSvg width={WIDTH} height={HEIGHT} label="绿色通道">
    <Board width={WIDTH} height={HEIGHT} />
    <Han text="绿色通道" x={WIDTH / 2} y={TEXT_Y} anchor="middle" font={han} />
  </GbSvg>
}

export const greenLane: SpecDefinition = {
  template: 'gb-green-lane',
  label: '绿色通道',
  category: 'facilities',
  gb: {
    code: '路74', figure: '图296c', drawing: 'E.241', clause: '9.5.5',
  },
  keywords: ['绿色通道', '收费站'],
  plate: 'green',
  defaults: {
  },
  fields: [],
  Render: GreenLaneSign,
}
