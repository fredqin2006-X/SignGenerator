import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  NameBoard,
} from './_shared'

/**
 * 路10 行政区划分界（8.4.2，图 215，制作图例 E.172），以行政区文字字高为 h。
 * 图 215 每块板面只标一侧行政区。切换板面时取对应行政区名称，单独渲染、导出。
 */
interface Config extends Record<string, unknown> {
  first: string
  second: string
  face: 'first' | 'second'
}

function AdminBoundarySign({
  config,
}: SpecSignProps<Config>) {
  return <NameBoard text={config[config.face]} label="行政区划分界" />
}

export const adminBoundary: SpecDefinition<Config> = {
  template: 'gb-admin-boundary',
  label: '行政区划分界',
  category: 'names',
  gb: {
    code: '路10',
    figure: '图215',
    drawing: 'E.172',
    clause: '8.4.2',
  },
  keywords: ['区界', '省界', '行政区'],
  plate: 'blue',
  defaults: {
    first: '北京界',
    // 图 215 未给另一面的名称，取可编辑的示例值。
    second: '河北界',
    face: 'first',
  },
  fields: [
    {
      type: 'text',
      key: 'first',
      label: '第一侧行政区文字',
      max: 14,
    },
    {
      type: 'text',
      key: 'second',
      label: '第二侧行政区文字',
      max: 14,
    },
    {
      type: 'segmented',
      key: 'face',
      label: '当前板面',
      options: [
        {
          value: 'first', label: '第一侧',
        },
        {
          value: 'second', label: '第二侧',
        },
      ],
    },
  ],
  Render: AdminBoundarySign,
  filenamePart: config => config[config.face],
  summary: config => config[config.face],
}
