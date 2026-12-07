import {
  useMemo, useState,
} from 'react'

import {
  Search,
} from 'lucide-react'

import {
  Dialog, DialogContent, DialogDescription, DialogTitle,
} from '@/components/ui/dialog'
import {
  CATEGORIES, matchesQuery, pickableCatalog, type CatalogEntry,
} from '@/lib/catalog'
import {
  createSign, restoreSign,
} from '@/lib/sign-model'
import type {
  Sign, SignTemplate,
} from '@/lib/types'
import {
  cn,
} from '@/lib/utils'
import {
  isSpecTemplate, prefillRoutes,
} from '@/signs/gb/registry'
import type {
  SpecCategory,
} from '@/signs/gb/types'

import {
  SignThumbnail,
} from './SignThumbnail'

const sampleCache = new Map<string, Sign>()

/** 模板库缩略图用的示例标志（默认值，编号牌取工作区里的），每种模板只建一次。 */
function sampleSign(template: SignTemplate, roadSignList: Sign[]) {
  const key = `${template}|${roadSignList.map(sign => sign.id).join()}`
  let sign = sampleCache.get(key)
  if (!sign) {
    const base = createSign({
      template,
    })
    sign = isSpecTemplate(template) ? restoreSign({
      ...base,
      specConfig: prefillRoutes(template, base.specConfig, roadSignList),
    }) ?? base : base
    sampleCache.set(key, sign)
  }
  return sign
}

interface TemplatePickerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onPick: (template: SignTemplate) => void
  roadSignList: Sign[]
  /** 打开时预选的分类（比如从“我的标志”的筛选进入）。 */
  initialCategory?: SpecCategory | 'all'
}

/** 新建标志：按分类浏览全部模板，可按名称、国标编号（如“路52”）、别名搜索。 */
export function TemplatePicker({
  open, onOpenChange, onPick, roadSignList, initialCategory = 'all',
}: TemplatePickerProps) {
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="h-[min(44rem,calc(100dvh-2rem))] w-[min(60rem,calc(100vw-2rem))] overflow-hidden p-0">
      {open && <PickerBody
        onPick={(template) => {
          onPick(template)
          onOpenChange(false)
        }}
        roadSignList={roadSignList}
        initialCategory={initialCategory}
      />}
    </DialogContent>
  </Dialog>
}

function PickerBody({
  onPick, roadSignList, initialCategory,
}: {
  onPick: (template: SignTemplate) => void
  roadSignList: Sign[]
  initialCategory: SpecCategory | 'all'
}) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<SpecCategory | 'all'>(initialCategory)
  const entries = pickableCatalog()
  const counts = useMemo(() => {
    const map = new Map<SpecCategory, number>()
    for (const entry of entries) {map.set(entry.category, (map.get(entry.category) ?? 0) + 1)}
    return map
  }, [entries])
  // 搜索时忽略分类，在全部模板里找。
  const results = useMemo(
    () => query.trim()
      ? entries.filter(entry => matchesQuery(entry, query))
      : entries.filter(entry => category === 'all' || entry.category === category),
    [entries, query, category],
  )
  const grouped = useMemo(() => CATEGORIES
    .map(info => ({
      info,
      items: results.filter(entry => entry.category === info.id),
    }))
    .filter(group => group.items.length > 0), [results])

  return <div className="flex min-h-0 flex-1 flex-col">
    <div className="flex shrink-0 flex-col gap-3 border-b px-5 pb-4 pt-4 pr-14">
      <div>
        <DialogTitle className="text-base font-semibold">新建标志</DialogTitle>
        <DialogDescription className="mt-0.5 text-xs text-muted-foreground">
          共 {entries.length} 种模板，按 GB 5768.2—2022 绘制。可搜索名称、国标编号（如“路52”）或用途。
        </DialogDescription>
      </div>
      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          autoFocus
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && results[0]) {onPick(results[0].template)}
          }}
          placeholder="搜索模板，例如：出口预告、路55、服务区"
          aria-label="搜索模板"
          className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
        />
      </label>
    </div>
    <div className="flex min-h-0 flex-1 max-md:flex-col">
      <nav aria-label="模板分类" className="w-44 shrink-0 overflow-y-auto border-r p-2 max-md:flex max-md:w-full max-md:gap-1 max-md:overflow-x-auto max-md:border-b max-md:border-r-0">
        <CategoryButton active={category === 'all' && !query} onClick={() => {
          setCategory('all')
          setQuery('')
        }} label="全部" count={entries.length} />
        {CATEGORIES.map(info => <CategoryButton
          key={info.id}
          active={category === info.id && !query}
          onClick={() => {
            setCategory(info.id)
            setQuery('')
          }}
          label={info.label}
          count={counts.get(info.id) ?? 0}
        />)}
      </nav>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {grouped.length === 0 && <p className="py-16 text-center text-sm text-muted-foreground">
          没有找到“{query}”相关的模板。
        </p>}
        {grouped.map(group => <section key={group.info.id} className="mb-6 last:mb-0">
          <h3 className="mb-2 text-xs font-semibold text-muted-foreground">
            {group.info.label} <span className="font-normal">· {group.items.length}</span>
          </h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-3">
            {group.items.map(entry => <TemplateCard
              key={entry.template}
              entry={entry}
              roadSignList={roadSignList}
              onPick={onPick}
            />)}
          </div>
        </section>)}
      </div>
    </div>
  </div>
}

function CategoryButton({
  active, onClick, label, count,
}: { active: boolean; onClick: () => void; label: string; count: number }) {
  return <button
    type="button"
    onClick={onClick}
    aria-current={active ? 'true' : undefined}
    className={cn(
      'flex h-8 w-full shrink-0 items-center justify-between gap-3 rounded-md px-2.5 text-left text-[13px] max-md:w-auto',
      active ? 'bg-accent font-medium text-accent-foreground' : 'text-foreground hover:bg-muted',
    )}
  >
    <span className="whitespace-nowrap">{label}</span>
    <span className="text-xs tabular-nums text-muted-foreground">{count}</span>
  </button>
}

function TemplateCard({
  entry, roadSignList, onPick,
}: { entry: CatalogEntry; roadSignList: Sign[]; onPick: (template: SignTemplate) => void }) {
  return <button
    type="button"
    onClick={() => onPick(entry.template)}
    className="group flex flex-col overflow-hidden rounded-lg border bg-background text-left outline-none hover:border-primary/60 hover:shadow-md focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
  >
    <SignThumbnail
      lazy
      sign={sampleSign(entry.template, roadSignList)}
      roadSignList={roadSignList}
      className="h-28 w-full rounded-none border-0 border-b bg-muted p-3"
    />
    <span className="flex flex-1 flex-col gap-1.5 p-2.5">
      <span className="line-clamp-2 text-[13px] font-medium leading-snug">{entry.label}</span>
      {entry.gb && <span className="mt-auto self-start rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
        {entry.gb}
      </span>}
    </span>
  </button>
}
