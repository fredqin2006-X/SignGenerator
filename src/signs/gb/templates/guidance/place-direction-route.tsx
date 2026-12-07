import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  PlaceBoards, placeRowsField, type PlaceConfig,
} from './_place-boards'

/** 路34（9.3.2，图254b，E.199）。取 h = 60 cm，编号牌高 100 cm。 */
function PlaceDirectionRoute(props: SpecSignProps<PlaceConfig>) {
  return <PlaceBoards {...props} variant="route" />
}

export const placeDirectionRoute: SpecDefinition<PlaceConfig> = {
  template: 'gb-place-direction-route',
  label: '带编号信息的地点、方向',
  category: 'distance',
  gb: {
    code: '路34', figure: '图254b', drawing: 'E.199', clause: '9.3.2',
  },
  keywords: ['分岔', '匝道', '编号牌'],
  plate: 'green',
  defaults: {
    rows: [
      {
        id: 'tianjin', place: '天津', direction: 'up-left', route: '',
      },
      {
        id: 'jinan', place: '济南', direction: 'up-right', route: '',
      },
    ],
  },
  fields: [placeRowsField('route')],
  Render: PlaceDirectionRoute,
}
