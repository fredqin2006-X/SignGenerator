import {
  normalizeSpecConfig,
} from './normalize'
import {
  SPEC_SIGNS,
} from './signs'

import type {
  SpecDefinition,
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
