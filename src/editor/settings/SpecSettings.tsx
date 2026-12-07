import {
  useId, useState, type ReactNode,
} from 'react'

import {
  ArrowDown, ArrowUp, ChevronRight, Plus, Trash2,
} from 'lucide-react'

import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  signTitle,
} from '@/lib/sign-display'
import type {
  Sign,
} from '@/lib/types'
import {
  cn,
} from '@/lib/utils'
import type {
  FieldSpec, ListField, SpecDefinition,
} from '@/signs/gb/types'

type Config = Record<string, unknown>

interface SpecSettingsProps {
  definition: SpecDefinition
  config: Config
  roadSignList: Sign[]
  onChange: (config: Config) => void
}

/** 新模板的设置面板：按 definition.fields 自动生成。数据规范化由 normalizeSpecConfig 负责。 */
export function SpecSettings({
  definition, config, roadSignList, onChange,
}: SpecSettingsProps) {
  return <div className="flex flex-col gap-4">
    <Fields
      fields={definition.fields}
      value={config}
      root={config}
      roadSignList={roadSignList}
      onChange={onChange}
    />
  </div>
}

function Fields({
  fields, value, root, roadSignList, onChange,
}: {
  fields: FieldSpec[]
  value: Config
  /** 顶层配置，供 when() 判断（列表项里的字段也按顶层判断）。 */
  root: Config
  roadSignList: Sign[]
  onChange: (value: Config) => void
}) {
  return <>
    {fields.map((field, index) => {
      const scope = field.type === 'group' ? root : {
        ...root, ...value,
      }
      if (field.when && !field.when(scope)) {return null}
      if (field.type === 'group') {
        return <Group key={`group-${index}`} label={field.label} collapsed={field.collapsed}>
          <Fields
            fields={field.fields}
            value={value}
            root={root}
            roadSignList={roadSignList}
            onChange={onChange}
          />
        </Group>
      }
      const set = (next: unknown) => onChange({
        ...value, [field.key]: next,
      })
      return <FieldControl
        key={field.key}
        field={field}
        value={value[field.key]}
        root={root}
        roadSignList={roadSignList}
        onChange={set}
      />
    })}
  </>
}

function FieldControl({
  field, value, root, roadSignList, onChange,
}: {
  field: Exclude<FieldSpec, { type: 'group' }>
  value: unknown
  root: Config
  roadSignList: Sign[]
  onChange: (value: unknown) => void
}) {
  const id = useId()
  switch (field.type) {
    case 'text':
      return <Row id={id} label={field.label} help={field.help} aside={<span className="tabular-nums">{Array.from(String(value ?? '')).length}/{field.max}</span>}>
        <DraftInput
          id={id}
          value={String(value ?? '')}
          placeholder={field.placeholder}
          onCommit={onChange}
        />
      </Row>
    case 'number':
      return <Row id={id} label={field.label} help={field.help}>
        <div className="relative">
          <DraftInput
            id={id}
            inputMode="decimal"
            value={String(value ?? '')}
            onCommit={(text) => {
              const number = Number(text)
              if (text.trim() && Number.isFinite(number)) {onChange(number)}
            }}
            className={field.unit ? 'pr-10' : undefined}
          />
          {field.unit && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{field.unit}</span>}
        </div>
        <p className="text-[11px] text-muted-foreground">范围 {field.min}–{field.max}{field.unit ?? ''}</p>
      </Row>
    case 'segmented':
      return <Row label={field.label} help={field.help}>
        <div
          role="radiogroup"
          aria-label={field.label}
          className="grid gap-0.5 rounded-md bg-muted p-0.5"
          style={{
            gridTemplateColumns: `repeat(${Math.min(field.options.length, 4)}, minmax(0, 1fr))`,
          }}
        >
          {field.options.map(option => <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              'h-8 truncate rounded px-2 text-[13px]',
              value === option.value ? 'bg-background font-medium text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {option.label}
          </button>)}
        </div>
      </Row>
    case 'select':
      return <Row id={id} label={field.label} help={field.help}>
        <Select value={String(value ?? '')} onValueChange={onChange}>
          <SelectTrigger id={id}><SelectValue /></SelectTrigger>
          <SelectContent>
            {field.options.map(option => <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>)}
          </SelectContent>
        </Select>
      </Row>
    case 'toggle':
      return <label className="flex min-h-9 cursor-pointer items-center justify-between gap-3">
        <span className="flex flex-col gap-0.5">
          <span className="text-[13px] font-medium">{field.label}</span>
          {field.help && <span className="text-[11px] leading-snug text-muted-foreground">{field.help}</span>}
        </span>
        <Switch checked={Boolean(value)} onChange={onChange} />
      </label>
    case 'route': {
      const options = roadSignList.filter(
        sign => !field.accept || field.accept.includes(sign.template),
      )
      const current = options.find(sign => sign.id === value)
      return <Row id={id} label={field.label} help={field.help ?? (options.length === 0 ? '先在“道路名称”里建一块编号牌或路名牌，这里才能选择。' : undefined)}>
        <Select value={current ? current.id : 'none'} onValueChange={next => onChange(next === 'none' ? '' : next)}>
          <SelectTrigger id={id}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="none">不显示编号牌</SelectItem>
            {options.map(sign => <SelectItem key={sign.id} value={sign.id}>
              {signTitle(sign)}
            </SelectItem>)}
          </SelectContent>
        </Select>
      </Row>
    }
    case 'list':
      return <ListControl
        field={field} value={value} root={root} roadSignList={roadSignList} onChange={onChange}
      />
  }
}

function ListControl({
  field, value, root, roadSignList, onChange,
}: {
  field: ListField
  value: unknown
  root: Config
  roadSignList: Sign[]
  onChange: (value: unknown) => void
}) {
  const items = Array.isArray(value) ? value as Config[] : []
  const update = (next: Config[]) => onChange(next)
  return <section className="flex flex-col gap-2">
    <div className="flex items-center justify-between">
      <h4 className="text-[13px] font-medium">{field.label}</h4>
      <span className="text-[11px] text-muted-foreground tabular-nums">{items.length}/{field.max}</span>
    </div>
    {field.help && <p className="-mt-1 text-[11px] leading-snug text-muted-foreground">{field.help}</p>}
    {items.map((item, index) => <div key={String(item.id ?? index)} className="rounded-lg border bg-surface">
      <div className="flex h-9 items-center gap-1 border-b pl-3 pr-1">
        <span className="min-w-0 flex-1 truncate text-xs font-medium text-muted-foreground">
          {field.itemLabel?.(item, index) || `第 ${index + 1} 项`}
        </span>
        <IconButton label="上移" disabled={index === 0} onClick={() => update(move(items, index, -1))}><ArrowUp /></IconButton>
        <IconButton label="下移" disabled={index === items.length - 1} onClick={() => update(move(items, index, 1))}><ArrowDown /></IconButton>
        <IconButton label="删除" disabled={items.length <= field.min} onClick={() => update(items.filter((_, i) => i !== index))} danger><Trash2 /></IconButton>
      </div>
      <div className="flex flex-col gap-3 p-3">
        <Fields
          fields={field.item}
          value={item}
          root={root}
          roadSignList={roadSignList}
          onChange={next => update(items.map((old, i) => i === index ? next : old))}
        />
      </div>
    </div>)}
    {items.length < field.max && <button
      type="button"
      onClick={() => update([...items, {
        ...structuredClone(field.newItem),
      }])}
      className="flex h-8 items-center justify-center gap-1 rounded-md border border-dashed text-[13px] text-muted-foreground hover:border-primary hover:text-primary"
    >
      <Plus className="size-3.5" />添加{field.label.replace(/列表$/, '')}
    </button>}
  </section>
}

function move<T>(items: T[], index: number, offset: number) {
  const next = [...items]
  const [item] = next.splice(index, 1)
  next.splice(index + offset, 0, item)
  return next
}

function IconButton({
  label, disabled, onClick, danger, children,
}: {
  label: string; disabled?: boolean; onClick: () => void; danger?: boolean; children: ReactNode
}) {
  return <button
    type="button"
    aria-label={label}
    title={label}
    disabled={disabled}
    onClick={onClick}
    className={cn(
      'flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30 [&_svg]:size-3.5',
      danger && 'hover:text-destructive',
    )}
  >
    {children}
  </button>
}

export function Row({
  id, label, help, aside, children,
}: { id?: string; label: string; help?: string; aside?: ReactNode; children: ReactNode }) {
  return <div className="flex flex-col gap-1.5">
    <div className="flex items-baseline justify-between gap-2">
      <label htmlFor={id} className="text-[13px] font-medium">{label}</label>
      {aside && <span className="text-[11px] text-muted-foreground">{aside}</span>}
    </div>
    {children}
    {help && <p className="text-[11px] leading-snug text-muted-foreground">{help}</p>}
  </div>
}

function Group({
  label, collapsed = false, children,
}: { label: string; collapsed?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(!collapsed)
  return <section className="flex flex-col gap-3 border-t pt-3">
    <button
      type="button"
      onClick={() => setOpen(current => !current)}
      aria-expanded={open}
      className="-mx-1 flex items-center gap-1 rounded px-1 text-left text-xs font-semibold text-muted-foreground hover:text-foreground"
    >
      <ChevronRight className={cn('size-3.5 transition-transform', open && 'rotate-90')} />
      {label}
    </button>
    {open && children}
  </section>
}

export function Switch({
  checked, onChange,
}: { checked: boolean; onChange: (checked: boolean) => void }) {
  return <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={(event) => {
      event.preventDefault()
      onChange(!checked)
    }}
    className={cn(
      'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border-2 border-transparent outline-none focus-visible:ring-3 focus-visible:ring-ring/40',
      checked ? 'bg-primary' : 'bg-input/60',
    )}
  >
    <span className={cn('block size-4 rounded-full bg-background shadow transition-transform', checked ? 'translate-x-4' : 'translate-x-0')} />
  </button>
}

/**
 * 输入时先保留草稿：中文输入法组字过程中、或暂时清空时，不让规范化把内容改回去；
 * 失焦后显示规范化后的值。
 */
function DraftInput({
  id, value, placeholder, inputMode, className, onCommit,
}: {
  id?: string
  value: string
  placeholder?: string
  inputMode?: 'decimal'
  className?: string
  onCommit: (text: string) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const [composing, setComposing] = useState(false)
  return <input
    id={id}
    value={draft ?? value}
    placeholder={placeholder}
    inputMode={inputMode}
    onChange={(event) => {
      setDraft(event.target.value)
      if (!composing) {onCommit(event.target.value)}
    }}
    onCompositionStart={() => setComposing(true)}
    onCompositionEnd={(event) => {
      setComposing(false)
      onCommit(event.currentTarget.value)
    }}
    onBlur={() => setDraft(null)}
    className={cn(
      'h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30',
      className,
    )}
  />
}
