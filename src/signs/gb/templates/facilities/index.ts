import type {
  SpecDefinition,
} from '@/signs/gb/types'

import {
  climbingLane,
} from './climbing-lane'
import {
  etcLane,
} from './etc-lane'
import {
  etcTollPlaza,
} from './etc-toll-plaza'
import {
  parkingAreaPreview,
} from './parking-area-preview'
import {
  phoneLocation,
} from './phone-location'
import {
  rescuePhone,
} from './rescue-phone'
import {
  serviceAreaPreview,
} from './service-area-preview'
import {
  trafficInfo,
} from './traffic-info'
import {
  weatherSpeed,
} from './weather-speed'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const FACILITY_SIGNS: SpecDefinition<any>[] = [
  trafficInfo,
  weatherSpeed,
  phoneLocation,
  rescuePhone,
  etcTollPlaza,
  etcLane,
  serviceAreaPreview,
  parkingAreaPreview,
  climbingLane,
]
