import {
  exitPreview,
} from './exit-preview'
import {
  exitPreviewUnnumbered,
} from './exit-preview-unnumbered'
import {
  straightLaneExit,
} from './straight-lane-exit'

import type {
  SpecDefinition,
} from '../../types'

/** 高速公路出口预告与出口方向（路42/46、44/45、48）。 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const EXIT_SIGNS: SpecDefinition<any>[] = [
  exitPreview,
  exitPreviewUnnumbered,
  straightLaneExit,
]
