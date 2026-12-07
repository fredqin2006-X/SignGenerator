import type {
  ComponentType,
} from 'react'

import type {
  SignColorKey,
} from '@/lib/palette'
import type {
  Sign,
} from '@/lib/types'

/**
 * 声明式设置字段。新模板（signs/gb/templates/）不写设置面板，只列字段，
 * 由 SpecSettings 渲染，并由 normalizeSpecConfig 按字段规范化存储数据。
 */
export type FieldSpec =
  | TextField
  | NumberField
  | ChoiceField
  | ToggleField
  | RouteField
  | ListField
  | GroupField

interface FieldBase<K extends string = string> {
  key: K
  label: string
  help?: string
  /** 返回 false 时隐藏（数据仍保留）。 */
  when?: (config: Record<string, unknown>) => boolean
}

export interface TextField extends FieldBase {
  type: 'text'
  /** 最多字符数（按字计）。 */
  max: number
  placeholder?: string
  /** 只保留这些字符，例如 '0-9.' 表示数字和小数点。 */
  allow?: string
  /** 允许留空；否则空值回退到默认值。 */
  allowEmpty?: boolean
  /** 先转成大写再过滤（编号字母等）。 */
  uppercase?: boolean
}

export interface NumberField extends FieldBase {
  type: 'number'
  min: number
  max: number
  step?: number
  unit?: string
}

export interface ChoiceField extends FieldBase {
  /** select：下拉；segmented：分段按钮（选项少时用）。 */
  type: 'select' | 'segmented'
  options: ReadonlyArray<{ value: string; label: string }>
}

export interface ToggleField extends FieldBase {
  type: 'toggle'
}

/**
 * 引用道路名称标识工作区里的编号牌。存的是那块标志的 id；
 * 找不到时（被删了）生成器应跳过或用 fallback 代码。
 */
export interface RouteField extends FieldBase {
  type: 'route'
  /** 只允许哪些类型的编号牌；默认全部道路名称标识。 */
  accept?: ReadonlyArray<Sign['template']>
}

export interface ListField extends FieldBase {
  type: 'list'
  item: FieldSpec[]
  min: number
  max: number
  /** 新增一项时的默认值。 */
  newItem: Record<string, unknown>
  /** 每一项的标题，例如 item => item.name。 */
  itemLabel?: (item: Record<string, unknown>, index: number) => string
}

export interface GroupField {
  type: 'group'
  key?: undefined
  label: string
  fields: FieldSpec[]
  /** 默认折叠。 */
  collapsed?: boolean
  when?: (config: Record<string, unknown>) => boolean
}

export type SpecCategory =
  | 'names'
  | 'intersection'
  | 'distance'
  | 'entrance-exit'
  | 'interchange'
  | 'route-markers'
  | 'facilities'
  | 'free'

export interface GbReference {
  /** 国标标志编号，如“路55”。 */
  code: string
  /** 正文示例图，如“图278”。 */
  figure?: string
  /** 附录 E 制作图例，如“E.222”。 */
  drawing?: string
  /** 条款号，如“9.4.1”。 */
  clause?: string
}

export interface SpecSignProps<C> {
  config: C
  sign: Sign
  roadSignList: Sign[]
}

export interface SpecDefinition<C extends Record<string, unknown> = Record<string, unknown>> {
  /** 模板值，统一以 gb- 开头。 */
  template: `gb-${string}`
  label: string
  category: SpecCategory
  gb: GbReference
  /** 搜索用的别名。 */
  keywords?: string[]
  /** 底色取色板里的哪种颜色。 */
  plate: SignColorKey
  /** 让用户选底色（蓝/绿）时，读这个字段。 */
  plateField?: keyof C & string
  defaults: C
  fields: FieldSpec[]
  Render: ComponentType<SpecSignProps<C>>
  /** 下载文件名里模板名之后的部分。 */
  filenamePart?: (config: C) => string
  /** 列表里的一行摘要。 */
  summary?: (config: C) => string
}
