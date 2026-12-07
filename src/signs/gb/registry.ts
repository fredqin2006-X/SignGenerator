import type {
  Sign,
} from '@/lib/types'

import {
  normalizeSpecConfig,
} from './normalize'
import {
  SPEC_SIGNS,
} from './templates'

import type {
  FieldSpec, RouteField, SpecDefinition,
} from './types'

export type SpecTemplate = `gb-${string}`

const BY_TEMPLATE = new Map<string, SpecDefinition>(
  SPEC_SIGNS.map(definition => [definition.template, definition]),
)

export function isSpecTemplate(value: unknown): value is SpecTemplate {
  return typeof value === 'string' && BY_TEMPLATE.has(value)
}

export function specDefinition(template: string): SpecDefinition | undefined {
  return BY_TEMPLATE.get(template)
}

export const specDefinitions = (): readonly SpecDefinition[] => SPEC_SIGNS

/** 规范化某个新模板的配置；不是新模板时返回空对象。 */
export function normalizeSpecConfigFor(template: string, raw: unknown) {
  const definition = BY_TEMPLATE.get(template)
  return definition ? normalizeSpecConfig(definition, raw) : {
  }
}

/**
 * 新建标志时，把空着的编号牌字段（route）填上工作区里第一块合适的道路名称标识，
 * 让默认效果接近国标示例图。多个 route 字段尽量填不同的编号牌。列表项里的字段同样处理。
 */
export function prefillRoutes(
  template: string,
  config: Record<string, unknown>,
  roadSignList: readonly Sign[],
): Record<string, unknown> {
  const definition = BY_TEMPLATE.get(template)
  if (!definition || roadSignList.length === 0) {return config}
  let next = 0
  const pick = (accept: RouteField['accept']) => {
    const options = roadSignList.filter(sign => !accept || accept.includes(sign.template))
    if (options.length === 0) {return ''}
    return options[next++ % options.length].id
  }
  const fill = (fields: FieldSpec[], value: Record<string, unknown>): Record<string, unknown> => {
    const result = {
      ...value,
    }
    for (const field of fields) {
      if (field.type === 'group') {
        Object.assign(result, fill(field.fields, result))
      } else if (field.type === 'route' && !result[field.key]) {
        result[field.key] = pick(field.accept)
      } else if (field.type === 'list' && Array.isArray(result[field.key])) {
        result[field.key] = (result[field.key] as Array<Record<string, unknown>>)
          .map(item => fill(field.item, item))
      }
    }
    return result
  }
  return fill(definition.fields, config)
}
