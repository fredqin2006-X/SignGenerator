import {
  useMemo, useState, type DragEvent,
} from 'react'

import {
  Copy, MoreHorizontal, PencilLine, Plus, Search, Trash2,
} from 'lucide-react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  CATEGORIES, catalogEntry, categoryOf, signMatchesQuery,
} from '@/lib/catalog'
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
  SpecCategory,
} from '@/signs/gb/types'

import {
  SignThumbnail,
} from './SignThumbnail'

const SIGN_DRAG_TYPE = 'application/x-sign-id'

export type SignFilter = SpecCategory | 'all'

interface MySignsProps {
  signs: Sign[]
  selectedId: string
  roadSignList: Sign[]
  filter: SignFilter
  onFilterChange: (filter: SignFilter) => void
  onSelect: (id: string) => void
  onCreate: () => void
  onRename: (id: string, name: string) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
  onReorder: (id: string, targetId: string, position: 'before' | 'after') => void
}

/** 左栏：全部标志，按分类筛选、搜索，拖动排序，⋯ 菜单里重命名 / 复制 / 删除。 */
export function MySigns({
  signs, selectedId, roadSignList, filter, onFilterChange, onSelect, onCreate,
  onRename, onDuplicate, onDelete, onReorder,
}: MySignsProps) {
  const [query, setQuery] = useState('')
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dropTarget, setDropTarget] = useState<{ id: string; position: 'before' | 'after' } | null>(null)

  const counts = useMemo(() => {
    const map = new Map<SpecCategory, number>()
    for (const sign of signs) {
      const category = categoryOf(sign.template)
      map.set(category, (map.get(category) ?? 0) + 1)
    }
    return map
  }, [signs])
  const visible = useMemo(
    () => signs.filter(sign => (filter === 'all' || categoryOf(sign.template) === filter) && signMatchesQuery(sign, query)),
    [signs, filter, query],
  )
  const chips = CATEGORIES.filter(
    category => (counts.get(category.id) ?? 0) > 0 || category.id === filter,
  )

  function dropPosition(event: DragEvent<HTMLElement>): 'before' | 'after' {
    const rect = event.currentTarget.getBoundingClientRect()
    return event.clientY < rect.top + rect.height / 2 ? 'before' : 'after'
  }

  return (
    <aside className="flex h-full min-h-0 flex-col bg-surface" aria-label="我的标志">
      <div className="flex shrink-0 flex-col gap-2.5 border-b p-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-semibold">
            我的标志 <span className="font-normal text-muted-foreground tabular-nums">{signs.length}</span>
          </h2>
          <button
            type="button"
            onClick={onCreate}
            className="flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium text-primary hover:bg-accent"
            title="新建标志（N）"
          >
            <Plus className="size-3.5" />新建
          </button>
        </div>
        <label className="relative block">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="搜索名称、编号、类型"
            aria-label="搜索我的标志"
            className="h-8 w-full rounded-md border border-border bg-background pl-8 pr-2 text-[13px] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
          />
        </label>
        {signs.length > 0 && <div className="flex flex-wrap gap-1" role="group" aria-label="按分类筛选">
          <FilterChip active={filter === 'all'} onClick={() => onFilterChange('all')} label="全部" />
          {chips.map(category => <FilterChip
            key={category.id}
            active={filter === category.id}
            onClick={() => onFilterChange(filter === category.id ? 'all' : category.id)}
            label={category.label}
            count={counts.get(category.id) ?? 0}
          />)}
        </div>}
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto p-2" aria-label="标志列表">
        {signs.length === 0 && <li className="px-3 py-10 text-center text-[13px] text-muted-foreground">
          还没有标志。
          <button type="button" onClick={onCreate} className="mt-2 block w-full font-medium text-primary hover:underline">
            从模板库新建
          </button>
        </li>}
        {signs.length > 0 && visible.length === 0 && <li className="px-3 py-10 text-center text-[13px] text-muted-foreground">
          没有符合条件的标志
        </li>}
        {visible.map((sign) => {
          const entry = catalogEntry(sign.template)
          const selected = sign.id === selectedId
          const drop = dropTarget?.id === sign.id ? dropTarget.position : null
          return <li
            key={sign.id}
            className={cn(
              'group relative rounded-lg',
              draggingId === sign.id && 'opacity-40',
              drop === 'before' && 'before:absolute before:inset-x-2 before:-top-px before:h-0.5 before:rounded before:bg-primary',
              drop === 'after' && 'after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded after:bg-primary',
            )}
            draggable={renamingId !== sign.id}
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = 'move'
              event.dataTransfer.setData(SIGN_DRAG_TYPE, sign.id)
              setDraggingId(sign.id)
            }}
            onDragOver={(event) => {
              if (!draggingId || draggingId === sign.id) {return}
              event.preventDefault()
              setDropTarget({
                id: sign.id, position: dropPosition(event),
              })
            }}
            onDrop={(event) => {
              const dragged = event.dataTransfer.getData(SIGN_DRAG_TYPE) || draggingId
              if (dragged && dragged !== sign.id && dropTarget) {
                event.preventDefault()
                onReorder(dragged, sign.id, dropTarget.position)
              }
              setDraggingId(null)
              setDropTarget(null)
            }}
            onDragEnd={() => {
              setDraggingId(null)
              setDropTarget(null)
            }}
          >
            <div
              role="button"
              tabIndex={0}
              aria-current={selected ? 'true' : undefined}
              onClick={() => onSelect(sign.id)}
              onKeyDown={(event) => {
                if (event.target !== event.currentTarget) {return}
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onSelect(sign.id)
                } else if (event.key === 'F2') {
                  setRenamingId(sign.id)
                }
              }}
              className={cn(
                'flex w-full cursor-default items-center gap-2.5 rounded-lg p-1.5 pr-9 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/40',
                selected ? 'bg-accent text-accent-foreground' : 'hover:bg-muted',
              )}
            >
              <SignThumbnail
                lazy
                sign={sign}
                roadSignList={roadSignList}
                className={cn('h-10 w-14 rounded-md bg-background p-1', selected && 'border-primary/30')}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                {renamingId === sign.id ? <RenameInput
                  initial={sign.name}
                  onDone={(name) => {
                    if (name !== null && name.trim() && name !== sign.name) {
                      onRename(sign.id, name.trim())
                    }
                    setRenamingId(null)
                  }}
                /> : <span
                  className="truncate text-[13px] font-medium"
                  onDoubleClick={() => setRenamingId(sign.id)}
                  title={signTitle(sign)}
                >
                  {signTitle(sign)}
                </span>}
                <span className={cn('truncate text-[11px]', selected ? 'text-accent-foreground/75' : 'text-muted-foreground')}>
                  {entry ? `${entry.gb ? `${entry.gb} · ` : ''}${entry.label}` : sign.template}
                </span>
              </span>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="absolute right-1.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground opacity-0 hover:bg-background hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100 data-[state=open]:opacity-100 max-md:opacity-100"
                  aria-label={`${signTitle(sign)} 的更多操作`}
                >
                  <MoreHorizontal className="size-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="min-w-36">
                <DropdownMenuItem onSelect={() => setRenamingId(sign.id)}>
                  <PencilLine className="size-3.5" />重命名
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => onDuplicate(sign.id)}>
                  <Copy className="size-3.5" />创建副本
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => onDelete(sign.id)} className="text-destructive focus:text-destructive [&_svg]:text-destructive">
                  <Trash2 className="size-3.5" />删除
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        })}
      </ul>
    </aside>
  )
}

function FilterChip({
  active, onClick, label, count,
}: { active: boolean; onClick: () => void; label: string; count?: number }) {
  return <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      'flex h-6 items-center gap-1 rounded-full border px-2 text-xs',
      active ? 'border-primary bg-primary text-primary-foreground' : 'bg-background text-foreground hover:border-foreground/40',
    )}
  >
    {label}
    {count !== undefined && <span className={cn('tabular-nums', active ? 'text-primary-foreground/80' : 'text-muted-foreground')}>{count}</span>}
  </button>
}

function RenameInput({
  initial, onDone,
}: { initial: string; onDone: (name: string | null) => void }) {
  const [value, setValue] = useState(initial)
  return <input
    autoFocus
    value={value}
    onChange={event => setValue(event.target.value)}
    onFocus={event => event.currentTarget.select()}
    onClick={event => event.stopPropagation()}
    onBlur={() => onDone(value)}
    onKeyDown={(event) => {
      event.stopPropagation()
      if (event.key === 'Enter') {onDone(value)}
      if (event.key === 'Escape') {onDone(null)}
    }}
    aria-label="标志名称"
    className="h-6 w-full rounded border border-ring bg-background px-1.5 text-[13px] text-foreground outline-none"
  />
}
