import type {
  FieldSpec, SpecDefinition,
} from './types'

type Config = Record<string, unknown>

/**
 * 按字段描述把任意来源的数据（localStorage、导入的 JSON、表单输入）整理成合法配置。
 * 字段缺失或类型不对时回退到默认值，所以旧数据和新字段可以共存。
 */
export function normalizeSpecConfig<C extends Config>(
  definition: SpecDefinition<C>,
  raw: unknown,
): C {
  return normalizeFields(definition.fields, definition.defaults, raw) as C
}

function normalizeFields(fields: FieldSpec[], defaults: Config, raw: unknown): Config {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw as Config : {
  }
  // 先保留默认值里所有键（包括没有对应字段的内部键），再逐个字段规范化。
  const result: Config = {
    ...defaults,
  }
  for (const key of Object.keys(defaults)) {
    if (!(key in source)) { continue }
    const value = source[key]
    if (typeof value === typeof defaults[key] && !isFieldKey(fields, key)) { result[key] = value }
  }
  for (const field of flatten(fields)) {
    result[field.key] = normalizeField(field, defaults[field.key], source[field.key])
  }
  return result
}

function isFieldKey(fields: FieldSpec[], key: string) {
  return flatten(fields).some(field => field.key === key)
}

type ValueField = Exclude<FieldSpec, { type: 'group' }>

export function flatten(fields: FieldSpec[]): ValueField[] {
  return fields.flatMap(field => field.type === 'group' ? flatten(field.fields) : [field])
}

function normalizeField(field: ValueField, fallback: unknown, value: unknown): unknown {
  switch (field.type) {
    case 'text': {
      if (typeof value !== 'string') { return fallback ?? '' }
      const source = field.uppercase ? value.toUpperCase() : value
      let text = field.allow ? source.replace(new RegExp(`[^${field.allow}]`, 'g'), '') : source
      text = Array.from(text).slice(0, field.max).join('')
      if (!text.trim() && !field.allowEmpty) { return fallback ?? '' }
      return text
    }
    case 'number': {
      const number = typeof value === 'number' ? value : Number(value)
      if (!Number.isFinite(number)) { return fallback ?? field.min }
      const stepped = field.step ? Math.round(number / field.step) * field.step : number
      return Math.min(field.max, Math.max(field.min, stepped))
    }
    case 'select':
    case 'segmented':
      return field.options.some(option => option.value === value) ? value : fallback
    case 'toggle':
      return typeof value === 'boolean' ? value : Boolean(fallback)
    case 'route':
      return typeof value === 'string' ? value : fallback ?? ''
    case 'list': {
      const fallbackItems = Array.isArray(fallback) ? fallback as Config[] : []
      const items = Array.isArray(value) ? value : fallbackItems
      const normalized = items.slice(0, field.max).map((item, index) => {
        const base = {
          ...field.newItem,
          ...fallbackItems[index] ?? {
          },
        }
        const next = normalizeFields(field.item, base, item)
        // 列表项需要稳定的 id，拖动和删除才不会错位。
        const id = item && typeof item === 'object' && typeof (item as Config).id === 'string'
          ? (item as Config).id
          : `item-${Math.random().toString(36).slice(2, 8)}`
        return {
          ...next,
          id,
        }
      })
      while (normalized.length < field.min) {
        normalized.push({
          ...normalizeFields(field.item, field.newItem, field.newItem),
          id: `item-${Math.random().toString(36).slice(2, 8)}`,
        })
      }
      return normalized
    }
  }
}
