import {
  Board, GbSvg, Han, Latin, U, latinWidth, useGbFonts,
} from '@/signs/gb/kit'
import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

/**
 * 路54 下一出口预告（9.3.11，图 276a)～b)，制作图例 E.221），以数字字高为 h。
 * E.221 a) 横竖尺寸链为 6.9h 和 2.3h，采用印刷总尺寸 7h×2.2h；
 * 横向余量均分到两端，纵向从上部留白减 0.1h，保持框内底部 0.4h。
 */
const INLINE = {
  width: 7,
  height: 2.2,
  nameX: 0.65,
  nameY: 0.8,
  nameGap: 0.1,
  nameHeight: 0.8,
  digitX: 4.8,
  unitX: 6.05,
  unitWidth: 0.6,
  bottom: 1.6,
}
// E.221 b)：首行字高 0.7h，行距 0.6h；数字框 1.5h、单位框 1.1h。
const STACKED = {
  width: 4.7,
  height: 3.5,
  nameX: 0.65,
  nameY: 0.6,
  nameGap: 0.2,
  nameHeight: 0.7,
  digitX: 1.95,
  unitX: 3.45,
  unitWidth: 1.1,
  bottom: 2.9,
}

interface Config extends Record<string, unknown> {
  layout: 'inline' | 'stacked'
  distance: number
}

function NextExitSign({
  config,
}: SpecSignProps<Config>) {
  const fonts = useGbFonts()
  const layout = config.layout === 'inline' ? INLINE : STACKED
  const value = String(config.distance)
  const digitScale = Math.min(1, 1.5 / latinWidth(fonts.latin, value))
  const unitScale = Math.min(1, layout.unitWidth / latinWidth(fonts.latin, 'km', 0.5, {
    reference: 'km',
  }))
  return <GbSvg width={layout.width} height={layout.height} label={`下一出口 ${value} km`}>
    <Board width={layout.width} height={layout.height} />
    {/* E.221 a) 汉字格宽 0.7h、高 0.8h；只缩横向以保留设计字高。 */}
    <g transform={`translate(${layout.nameX * U} 0) scale(${0.7 / layout.nameHeight} 1)`}>
      <Han
        text="下一出口" x={0} y={layout.nameY} size={layout.nameHeight}
        gap={layout.nameGap * layout.nameHeight / 0.7} font={fonts.han}
      />
    </g>
    <g transform={`translate(${layout.digitX * U} 0) scale(${digitScale} 1)`}>
      <Latin text={value} x={0} y={layout.bottom - 1} anchor="middle" font={fonts.latin} />
    </g>
    <g transform={`translate(${layout.unitX * U} 0) scale(${unitScale} 1)`}>
      <Latin
        text="km" x={0} y={layout.bottom - 0.5} size={0.5} reference="km"
        anchor="middle" font={fonts.latin}
      />
    </g>
  </GbSvg>
}

export const nextExit: SpecDefinition<Config> = {
  template: 'gb-next-exit',
  label: '下一出口预告',
  category: 'entrance-exit',
  gb: {
    code: '路54', figure: '图276', drawing: 'E.221', clause: '9.3.11',
  },
  keywords: ['下一出口', '出口预告', '公里'],
  plate: 'green',
  defaults: {
    layout: 'inline', distance: 15,
  },
  fields: [
    {
      type: 'segmented',
      key: 'layout',
      label: '版式',
      options: [
        {
          value: 'inline', label: '单行',
        },
        {
          value: 'stacked', label: '双行',
        },
      ],
    },
    {
      type: 'number', key: 'distance', label: '下一出口距离', min: 9, max: 99, step: 1, unit: 'km',
    },
  ],
  Render: NextExitSign,
  filenamePart: config => `${config.distance}km`,
  summary: config => `${config.distance} km`,
}
