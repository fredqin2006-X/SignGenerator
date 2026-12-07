import type {
  SpecDefinition,
} from '@/signs/gb/types'

import {
  expresswayEnd,
} from './expressway-end'
import {
  expresswayEndPreview,
} from './expressway-end-preview'
import {
  expresswayKmPost,
} from './expressway-km-post'
import {
  expresswayStart,
} from './expressway-start'
import {
  hectometerPost,
} from './hectometer-post'
import {
  kmPost,
} from './km-post'
import {
  unnumberedEnd,
} from './unnumbered-end'
import {
  unnumberedEndPreview,
} from './unnumbered-end-preview'
import {
  unnumberedKmPost,
} from './unnumbered-km-post'
import {
  unnumberedStart,
} from './unnumbered-start'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ROUTE_MARKER_SIGNS: SpecDefinition<any>[] = [
  expresswayStart,
  unnumberedStart,
  expresswayEndPreview,
  unnumberedEndPreview,
  expresswayEnd,
  unnumberedEnd,
  expresswayKmPost,
  unnumberedKmPost,
  hectometerPost,
  kmPost,
]
