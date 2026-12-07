import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  NameBoard,
} from './_shared'

/**
 * 路9 地名（8.4.1，图 214a)～c)，制作图例 E.172），以地名字高为 h。
 * 三个示例共用单行版面：三个字为 4.4h×2h，字数变化时沿用 E.172 的间距。
 */
interface Config extends Record<string, unknown> {
  name: string
}

function PlaceNameSign({
  config,
}: SpecSignProps<Config>) {
  return <NameBoard text={config.name} label="地名" />
}

export const placeName: SpecDefinition<Config> = {
  template: 'gb-place-name',
  label: '地名',
  category: 'names',
  gb: {
    code: '路9',
    figure: '图214',
    drawing: 'E.172',
    clause: '8.4.1',
  },
  keywords: ['地名', '村镇', '地点'],
  plate: 'blue',
  defaults: {
    name: '上清水',
  },
  fields: [
    {
      type: 'text',
      key: 'name',
      label: '地名',
      max: 14,
    },
  ],
  Render: PlaceNameSign,
  filenamePart: config => config.name,
  summary: config => config.name,
}
