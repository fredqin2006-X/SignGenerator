import type {
  SpecDefinition, SpecSignProps,
} from '@/signs/gb/types'

import {
  PlaceBoards, placeRowsField, type PlaceConfig,
} from './_place-boards'

/** 路35（9.3.2，图254c、255，E.200）。取 h = 60 cm，方位框 1h 见 E.200。 */
function PlaceDirectionRouteCardinal(props: SpecSignProps<PlaceConfig>) {
  return <PlaceBoards {...props} variant="cardinal" />
}

export const placeDirectionRouteCardinal: SpecDefinition<PlaceConfig> = {
  template: 'gb-place-direction-route-cardinal',
  label: '带编号、方向信息的地点、方向',
  category: 'distance',
  gb: {
    code: '路35', figure: '图254c、255', drawing: 'E.200', clause: '9.3.2',
  },
  keywords: ['分岔', '方位', '东西南北'],
  plate: 'green',
  defaults: {
    rows: [
      {
        id: 'tianjin', place: '天津', direction: 'up-left', route: '', cardinal: '北',
      },
      {
        id: 'jinan', place: '济南', direction: 'up-right', route: '', cardinal: '南',
      },
    ],
  },
  fields: [placeRowsField('cardinal')],
  Render: PlaceDirectionRouteCardinal,
}
