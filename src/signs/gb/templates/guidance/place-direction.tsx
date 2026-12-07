import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  PlaceBoards, placeRowsField, type PlaceConfig,
} from './_place-boards'

/** 路33（9.3.2，图254a，E.198）。以地名字高为 h，单牌总高 2.5h。 */
function PlaceDirection(props: SpecSignProps<PlaceConfig>) {
  return <PlaceBoards {...props} variant="place" />
}

export const placeDirection: SpecDefinition<PlaceConfig> = {
  template: 'gb-place-direction',
  label: '地点、方向',
  category: 'distance',
  gb: {
    code: '路33', figure: '图254a', drawing: 'E.198', clause: '9.3.2',
  },
  keywords: ['分岔', '匝道', '地点方向'],
  plate: 'green',
  defaults: {
    rows: [
      {
        id: 'hefei', place: '合肥', direction: 'up-left',
      },
      {
        id: 'nanjing', place: '南京', direction: 'up-right',
      },
    ],
  },
  fields: [placeRowsField('place')],
  Render: PlaceDirection,
}
