/**
 * 路77 爬坡车道（9.5.8，图 300，E.244 a)–d)），h 为“爬坡车道”字高。
 */
import {
  Board, DownChevronArrow, GbSvg, Han, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'
import {
  useSignColors,
} from '@/signs/shared/sign-colors'

import {
  ClimbingIcon,
} from './icons'

// E.244：四式均高 3.5h；b) 增加左侧 2h 后宽 7.8h，其余 5.8h。
const HEIGHT = 3.5
const STANDARD_WIDTH = 5.8
const START_WIDTH = 7.8

interface Config extends Record<string, unknown> {
  mode: 'preview' | 'start' | 'continue' | 'end'
}

const MODES = {
  preview: '起点预告',
  start: '起点',
  continue: '车道中段',
  end: '终点',
}

function ClimbingLaneSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const colors = useSignColors()
  const start = config.mode === 'start'
  const preview = config.mode === 'preview'
  const width = start ? START_WIDTH : STANDARD_WIDTH
  return <GbSvg width={width} height={HEIGHT} label={`爬坡车道 ${MODES[config.mode]}`}>
    <Board width={width} height={HEIGHT} />
    {start && <ClimbingIcon x={0.6} y={0.5} size={2.5} fill={colors.text} />}
    {(start || preview) && <Han
      text="大型车辆" x={start ? 4.2 : 0.6} y={0.6}
      size={0.6} gap={0.2} font={fonts.han}
    />}
    <Han
      text="爬坡车道" x={start ? 2.6 : 0.6} y={start || preview ? 1.9 : 0.6}
      gap={0.2} font={fonts.han}
    />
    {/* E.244 c)：下箭头落在居中的 1h 方格内。 */}
    {config.mode === 'continue' && <DownChevronArrow x={width / 2} y={2} a={1 / 1.4} />}
    {config.mode === 'end' && <Han text="结束" x={3.8} y={2.3} size={0.6} gap={0.2} font={fonts.han} />}
  </GbSvg>
}

export const climbingLane: SpecDefinition<Config> = {
  template: 'gb-climbing-lane',
  label: '爬坡车道',
  category: 'facilities',
  gb: {
    code: '路77', figure: '图300 a)–d)', drawing: 'E.244 a)–d)', clause: '9.5.8',
  },
  keywords: ['爬坡专用车道', '大型车辆', '爬坡车道结束'],
  plate: 'green',
  defaults: {
    mode: 'preview',
  },
  fields: [
    {
      type: 'select',
      key: 'mode',
      label: '设置位置',
      options: Object.entries(MODES).map(([value, label]) => ({
        value, label,
      })),
    },
  ],
  Render: ClimbingLaneSign,
  filenamePart: config => MODES[config.mode],
}
