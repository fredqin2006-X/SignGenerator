import {
  Board, GbSvg, Han, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  EtcIcon,
} from './icons'

/** 路72（9.5.5，图296a，E.239）。ETC 字样高 1h，“电子收费”高 0.5h。 */
const WIDTH = 5
const HEIGHT = 2.5
// E.239：上边框和留白各 0.2h，两个文字框相隔 0.2h。
const TITLE_Y = 0.4
const ETC_WIDTH = 2.6
const ETC_Y = 1.1

function EtcOnlyLaneSign() {
  const {
    han,
  } = useGbFonts()
  const {
    text,
  } = useSignColors()
  return <GbSvg width={WIDTH} height={HEIGHT} label="电子收费 ETC">
    <Board width={WIDTH} height={HEIGHT} />
    <Han text="电子收费" x={WIDTH / 2} y={TITLE_Y} size={0.5} gap={0.06} anchor="middle" font={han} />
    <EtcIcon x={(WIDTH - ETC_WIDTH) / 2} y={ETC_Y} size={ETC_WIDTH} fill={text} />
  </GbSvg>
}

export const etcOnlyLane: SpecDefinition = {
  template: 'gb-etc-only-lane',
  label: 'ETC 车道',
  category: 'facilities',
  gb: {
    code: '路72', figure: '图296a', drawing: 'E.239', clause: '9.5.5',
  },
  keywords: ['ETC', '电子收费', '不停车收费'],
  plate: 'yellow',
  defaults: {
  },
  fields: [],
  Render: EtcOnlyLaneSign,
}
