import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  NameBoard,
} from './_shared'

/**
 * 路11 道路管理分界（8.4.2，图 216，制作图例 E.175）。
 * 取管理单位实际字高为 h，按 8.4.2 宜为表 3 规定字高的一半。
 * E.175 的四字版面为 5.6h×2h，增减字数时保留图例的字距及边距。
 */
interface Config extends Record<string, unknown> {
  authority: string
}

function RoadAuthorityBoundarySign({
  config,
}: SpecSignProps<Config>) {
  return <NameBoard text={config.authority} label="道路管理分界" />
}

export const roadAuthorityBoundary: SpecDefinition<Config> = {
  template: 'gb-road-authority-boundary',
  label: '道路管理分界',
  category: 'names',
  gb: {
    code: '路11',
    figure: '图216',
    drawing: 'E.175',
    clause: '8.4.2',
  },
  keywords: ['养护', '道班', '管理单位'],
  plate: 'blue',
  defaults: {
    authority: '平谷道班',
  },
  fields: [
    {
      type: 'text',
      key: 'authority',
      label: '管理单位',
      max: 16,
    },
  ],
  Render: RoadAuthorityBoundarySign,
  filenamePart: config => config.authority,
  summary: config => config.authority,
}
