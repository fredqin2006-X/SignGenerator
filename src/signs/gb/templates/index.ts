import type {
  SpecDefinition,
} from '@/signs/gb/types'

import {
  exitCountdown,
} from './exit-countdown'
import {
  EXIT_SIGNS,
} from './exits'
import {
  FACILITY_SIGNS,
} from './facilities'
import {
  GENERAL_SIGNS,
} from './general'
import {
  GUIDANCE_SIGNS,
} from './guidance'
import {
  ROUTE_MARKER_SIGNS,
} from './route-markers'

/**
 * 所有新模板。新增模板：在 signs/ 的某个子目录下写一个文件导出 SpecDefinition，
 * 再加到那个子目录 index.ts 的数组里。数组顺序就是模板库里同一分类内的显示顺序。
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SPEC_SIGNS: SpecDefinition<any>[] = [
  ...EXIT_SIGNS,
  exitCountdown,
  ...GENERAL_SIGNS,
  ...ROUTE_MARKER_SIGNS,
  ...FACILITY_SIGNS,
  ...GUIDANCE_SIGNS,
]
