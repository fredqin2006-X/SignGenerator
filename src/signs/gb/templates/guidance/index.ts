import type {
  SpecDefinition,
} from '@/signs/gb/types'

import {
  detour,
} from './detour'
import {
  distanceMultiExit,
} from './distance-multi-exit'
import {
  distanceWithRoad,
} from './distance-with-road'
import {
  emergencyPhone,
} from './emergency-phone'
import {
  entrancePreviewOne,
} from './entrance-preview-one'
import {
  entrancePreviewOverlap,
} from './entrance-preview-overlap'
import {
  etcOnlyLane,
} from './etc-only-lane'
import {
  exit,
} from './exit'
import {
  greenLane,
} from './green-lane'
import {
  manualTollLane,
} from './manual-toll-lane'
import {
  placeDirection,
} from './place-direction'
import {
  placeDirectionRoute,
} from './place-direction-route'
import {
  placeDirectionRouteCardinal,
} from './place-direction-route-cardinal'
import {
  takeCard,
} from './take-card'

/** 入口预告、地点方向、收费车道等指路标志（路24、30、32–35、39、40、53、65、67、72–74）。 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const GUIDANCE_SIGNS: SpecDefinition<any>[] = [
  entrancePreviewOne,
  entrancePreviewOverlap,
  placeDirection,
  placeDirectionRoute,
  placeDirectionRouteCardinal,
  distanceMultiExit,
  distanceWithRoad,
  exit,
  detour,
  takeCard,
  emergencyPhone,
  etcOnlyLane,
  manualTollLane,
  greenLane,
]
