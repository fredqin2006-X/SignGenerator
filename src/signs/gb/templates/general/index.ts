import type {
  SpecDefinition,
} from '@/signs/gb/types'

import {
  adminBoundary,
} from './admin-boundary'
import {
  direction,
} from './direction'
import {
  exitNumber,
} from './exit-number'
import {
  laneIntersection,
} from './lane-intersection'
import {
  nextExit,
} from './next-exit'
import {
  placeName,
} from './place-name'
import {
  roadAuthorityBoundary,
} from './road-authority-boundary'
import {
  stackedIntersection,
} from './stacked-intersection'
import {
  tunnelExitDistance,
} from './tunnel-exit-distance'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const GENERAL_SIGNS: SpecDefinition<any>[] = [
  stackedIntersection,
  laneIntersection,
  placeName,
  adminBoundary,
  roadAuthorityBoundary,
  tunnelExitDistance,
  direction,
  exitNumber,
  nextExit,
]
