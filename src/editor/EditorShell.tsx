'use client'
import {
  useEffect, useRef, useState, type ReactNode,
} from 'react'

import {
  Download, FileJson, FileUp, Keyboard, LayoutGrid, Menu, MoreHorizontal, Plus, Redo2, Undo2,
} from 'lucide-react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Button,
} from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogDescription, DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  categoryForRoute, categoryLabel, categoryOf,
} from '@/lib/catalog'
import {
  createZip, downloadBlob, safeFilename, uniqueNames,
} from '@/lib/export'
import {
  publicUrl,
} from '@/lib/public-url'
import {
  signTitle,
} from '@/lib/sign-display'
import {
  restoreSign,
} from '@/lib/sign-model'
import type {
  Sign, SignTemplate,
} from '@/lib/types'
import {
  signFilename,
} from '@/signs/render'
import {
  signsReferencing, useWorkspace,
} from '@/state/use-workspace'
import {
  parseWorkspace, serializeWorkspace,
} from '@/state/workspace-storage'

import {
  Canvas, type CanvasBackground, type CanvasHandle,
} from './Canvas'
import {
  Inspector,
} from './Inspector'
import {
  MySigns, type SignFilter,
} from './MySigns'
import {
  useOffscreenRenderer,
} from './OffscreenRenderer'
import PaletteMenu from './PaletteMenu'
import {
  TemplatePicker,
} from './TemplatePicker'
import ThemeToggle from './ThemeToggle'
import {
  Toast, useToast,
} from './Toast'
import packageInfo from '../../package.json'

const BACKGROUND_KEY = 'sign-generator:canvas-background'

const SHORTCUTS: Array<[string, string]> = [
  ['N', '新建标志（打开模板库）'],
  ['Ctrl + Z', '撤销'],
  ['Ctrl + Shift + Z / Ctrl + Y', '重做'],
  ['Ctrl + D', '创建副本'],
  ['Delete', '删除当前标志'],
  ['↑ / ↓', '切换上一个 / 下一个标志'],
  ['Ctrl + S', '下载当前标志 SVG'],
  ['F 或双击画布', '适合窗口'],
  ['+ / -', '放大 / 缩小'],
  ['F2 或双击名称', '重命名（在列表中）'],
]

/**
 * 编辑器：顶栏 + 我的标志 | 画布 | 设置。
 * route 是旧版网址里的分类（/signs、/free-mode 等），作为打开时的筛选。
 */
export function EditorShell({
  route,
}: { route?: string }) {
  const workspace = useWorkspace()
  const {
    signs, selectedSign, roadSignList,
  } = workspace
  const [filter, setFilter] = useState<SignFilter>(() => categoryForRoute(route) ?? 'all')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<{ sign: Sign; refs: Sign[] } | null>(null)
  const [background, setBackground] = useState<CanvasBackground>(readBackground)
  const canvasRef = useRef<CanvasHandle>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const importMode = useRef<'append' | 'replace'>('append')
  const {
    toast, show, dismiss,
  } = useToast()
  const offscreen = useOffscreenRenderer(roadSignList)

  /** 切换筛选时，当前选中的标志不在新分类里就改选该分类的第一个。 */
  function changeFilter(next: SignFilter) {
    setFilter(next)
    if (next === 'all' || !selectedSign || categoryOf(selectedSign.template) === next) {return}
    const first = signs.find(sign => categoryOf(sign.template) === next)
    if (first) {workspace.selectSign(first.id)}
  }

  // 从旧版分类网址（如 /free-mode）进入时，同样选中该分类的第一个标志。
  const syncedRoute = useRef(false)
  useEffect(() => {
    if (syncedRoute.current) {return}
    syncedRoute.current = true
    if (filter !== 'all' && selectedSign && categoryOf(selectedSign.template) !== filter) {
      const first = signs.find(sign => categoryOf(sign.template) === filter)
      if (first) {workspace.selectSign(first.id)}
    }
  })

  function changeBackground(next: CanvasBackground) {
    setBackground(next)
    try { localStorage.setItem(BACKGROUND_KEY, next) } catch { /* 无痕模式下忽略 */ }
  }

  function create(template: SignTemplate) {
    workspace.addSign(template)
    if (filter !== 'all' && categoryOf(template) !== filter) {setFilter(categoryOf(template))}
    setDrawerOpen(false)
  }

  function requestDelete(id: string) {
    const sign = signs.find(item => item.id === id)
    if (!sign) {return}
    const refs = signsReferencing(signs, id)
    if (refs.length > 0) {
      setPendingDelete({
        sign, refs,
      })
      return
    }
    deleteNow(sign)
  }

  function deleteNow(sign: Sign) {
    workspace.deleteSign(sign.id)
    show(`已删除“${signTitle(sign)}”`, {
      action: {
        label: '撤销', onClick: workspace.undo,
      },
    })
  }

  function exportJson() {
    const date = new Date().toISOString().slice(0, 10)
    downloadBlob(new Blob([serializeWorkspace({
      signs, selectedId: workspace.selectedId,
    })], {
      type: 'application/json',
    }), `道路标牌_${date}.json`)
  }

  async function exportZip(list: Sign[], label: string) {
    if (list.length === 0 || offscreen.busy) {return}
    show(`正在生成 ${list.length} 个 SVG…`, {
      duration: 60000,
    })
    const svgs = await offscreen.render(list)
    const encoder = new TextEncoder()
    const names = uniqueNames(list.map(sign => safeFilename(signFilename(sign))))
    const files = svgs.flatMap((svg, index) => svg ? [{
      name: names[index], data: encoder.encode(svg),
    }] : [])
    downloadBlob(createZip(files), `道路标牌_${label}.zip`)
    const failed = list.length - files.length
    show(failed > 0 ? `已导出 ${files.length} 个，${failed} 个渲染失败已跳过` : `已导出 ${files.length} 个 SVG`)
  }

  async function importFile(file: File) {
    try {
      const data: unknown = JSON.parse(await file.text())
      const incoming = Array.isArray(data)
        ? data.map(restoreSign).filter((sign): sign is Sign => Boolean(sign))
        : parseWorkspace(data).signs
      if (incoming.length === 0) {throw new Error('文件里没有标志')}
      workspace.importSigns(incoming, importMode.current)
      setFilter('all')
      show(`已导入 ${incoming.length} 个标志`, {
        action: {
          label: '撤销', onClick: workspace.undo,
        },
      })
    } catch (error) {
      show(`导入失败：${error instanceof Error ? error.message : String(error)}`, {
        tone: 'error',
      })
    }
  }

  function startImport(mode: 'append' | 'replace') {
    importMode.current = mode
    fileRef.current?.click()
  }

  // 全局快捷键：焦点在输入框或有对话框打开时不处理。
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"], [role="combobox"]')) {return}
      if (document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"]')) {return}
      const mod = event.ctrlKey || event.metaKey
      const key = event.key.toLowerCase()
      const visible = signs.filter(sign => filter === 'all' || categoryOf(sign.template) === filter)
      const index = visible.findIndex(sign => sign.id === workspace.selectedId)
      let handled = true
      if (mod && key === 'z' && !event.shiftKey) {workspace.undo()}
      else if (mod && (key === 'y' || key === 'z' && event.shiftKey)) {workspace.redo()}
      else if (mod && key === 'd') {if (selectedSign) {workspace.duplicateSign(selectedSign.id)}}
      else if (mod && key === 's') {canvasRef.current?.downloadSvg()}
      else if (mod || event.altKey) {handled = false}
      else if (key === 'delete' || key === 'backspace') {if (selectedSign) {requestDelete(selectedSign.id)}}
      else if (key === 'n') {setPickerOpen(true)}
      else if (key === 'f') {canvasRef.current?.fit()}
      else if (key === '+' || key === '=') {canvasRef.current?.zoom(1.25)}
      else if (key === '-') {canvasRef.current?.zoom(0.8)}
      else if (key === 'arrowdown' && visible.length > 0) {workspace.selectSign(visible[Math.min(visible.length - 1, index + 1)].id)}
      else if (key === 'arrowup' && visible.length > 0) {workspace.selectSign(visible[Math.max(0, index - 1)].id)}
      else if (key === '?') {setShortcutsOpen(true)}
      else {handled = false}
      if (handled) {event.preventDefault()}
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  })

  const mySigns = <MySigns
    signs={signs}
    selectedId={workspace.selectedId}
    roadSignList={roadSignList}
    filter={filter}
    onFilterChange={changeFilter}
    onSelect={(id) => {
      workspace.selectSign(id)
      setDrawerOpen(false)
    }}
    onCreate={() => setPickerOpen(true)}
    onRename={(id, name) => workspace.updateSignById(id, {
      name,
    })}
    onDuplicate={workspace.duplicateSign}
    onDelete={requestDelete}
    onReorder={workspace.reorderSign}
  />
  const filtered = filter === 'all' ? [] : signs.filter(sign => categoryOf(sign.template) === filter)

  return <>
    <header className="flex h-12 shrink-0 items-center gap-1 border-b bg-background px-2 sm:px-3">
      <Button variant="ghost" size="icon" className="size-8 md:hidden" onClick={() => setDrawerOpen(true)} aria-label="我的标志">
        <Menu className="size-4" />
      </Button>
      <a href={publicUrl('/')} className="mr-2 flex min-w-0 items-center gap-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/40" aria-label="道路标牌生成器">
        <BrandMark />
        <span className="truncate text-[15px] font-semibold tracking-tight max-sm:hidden">道路标牌生成器</span>
        <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground max-lg:hidden">
          v{packageInfo.version} · GB 5768.2—2022
        </span>
      </a>
      <div className="flex items-center border-l pl-1 sm:ml-1 sm:pl-2">
        <IconAction label="撤销（Ctrl+Z）" disabled={!workspace.canUndo} onClick={workspace.undo}><Undo2 /></IconAction>
        <IconAction label="重做（Ctrl+Shift+Z）" disabled={!workspace.canRedo} onClick={workspace.redo}><Redo2 /></IconAction>
      </div>
      <div className="ml-auto flex items-center gap-1">
        <Button size="sm" onClick={() => setPickerOpen(true)} title="新建标志（N）">
          <Plus className="size-4" /><span className="max-sm:hidden">新建标志</span>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="size-8" aria-label="项目：导入、导出">
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-56">
            <DropdownMenuLabel>批量导出</DropdownMenuLabel>
            <DropdownMenuItem disabled={signs.length === 0} onSelect={() => void exportZip(signs, '全部')}>
              <Download className="size-3.5" />全部标志 SVG（{signs.length}，ZIP）
            </DropdownMenuItem>
            {filter !== 'all' && <DropdownMenuItem disabled={filtered.length === 0} onSelect={() => void exportZip(filtered, categoryLabel(filter))}>
              <Download className="size-3.5" />“{categoryLabel(filter)}”SVG（{filtered.length}，ZIP）
            </DropdownMenuItem>}
            <DropdownMenuSeparator />
            <DropdownMenuLabel>项目数据</DropdownMenuLabel>
            <DropdownMenuItem onSelect={exportJson}>
              <FileJson className="size-3.5" />导出为 JSON 备份
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => startImport('append')}>
              <FileUp className="size-3.5" />导入 JSON（追加）
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => startImport('replace')}>
              <FileUp className="size-3.5" />导入 JSON（替换全部）
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setShortcutsOpen(true)}>
              <Keyboard className="size-3.5" />键盘快捷键
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a href={publicUrl('/gallery')} target="_blank" rel="noreferrer">
                <LayoutGrid className="size-3.5" />模板图库（核对版式）
              </a>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <PaletteMenu />
        <ThemeToggle />
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file) {void importFile(file)}
        }}
      />
    </header>

    {workspace.storageIssue && <div role="alert" className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-warning/40 bg-warning/10 px-4 py-2 text-[13px] text-warning">
      <span className="min-w-0 flex-1">
        浏览器里保存的旧数据读取失败（{workspace.storageIssue.message}）。为免覆盖，自动保存已暂停。
      </span>
      <button
        type="button"
        className="font-medium underline underline-offset-2"
        onClick={() => downloadBlob(new Blob([workspace.storageIssue?.raw ?? '']), '道路标牌_原始数据.json')}
      >
        下载原始数据
      </button>
      <button type="button" className="font-medium underline underline-offset-2" onClick={workspace.clearStorageIssue}>
        放弃旧数据，继续自动保存
      </button>
    </div>}

    <main className="flex min-h-0 flex-1 flex-col md:grid md:grid-cols-[15rem_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)_minmax(0,42%)] lg:grid-cols-[16rem_minmax(0,1fr)_22rem] lg:grid-rows-[minmax(0,1fr)]">
      <div className="hidden min-h-0 border-r md:row-span-2 md:block lg:row-span-1">
        {mySigns}
      </div>
      <div className="h-[42dvh] min-h-0 shrink-0 border-b bg-canvas md:col-start-2 md:row-start-1 md:h-auto lg:border-b-0">
        {selectedSign ? <Canvas
          handleRef={canvasRef}
          sign={selectedSign}
          roadSignList={roadSignList}
          background={background}
          onBackgroundChange={changeBackground}
          onNotify={message => show(message)}
        /> : <EmptyState onCreate={() => setPickerOpen(true)} />}
      </div>
      <div className="min-h-0 flex-1 md:col-start-2 md:row-start-2 lg:col-start-3 lg:row-start-1 lg:border-l">
        {selectedSign ? <Inspector
          key={selectedSign.id}
          sign={selectedSign}
          roadSignList={roadSignList}
          expresswaySignList={workspace.expresswaySignList}
          onChange={workspace.updateSelected}
        /> : <p className="p-6 text-[13px] text-muted-foreground">选中一个标志后在这里修改内容。</p>}
      </div>
    </main>

    <Dialog open={drawerOpen} onOpenChange={setDrawerOpen}>
      <DialogContent
        hideClose
        className="left-0 top-0 h-dvh max-h-none w-[min(20rem,88vw)] translate-x-0 translate-y-0 rounded-none border-y-0 border-l-0 p-0"
      >
        <DialogTitle className="sr-only">我的标志</DialogTitle>
        <DialogDescription className="sr-only">选择、搜索或管理标志</DialogDescription>
        {drawerOpen && mySigns}
      </DialogContent>
    </Dialog>

    <TemplatePicker
      open={pickerOpen}
      onOpenChange={setPickerOpen}
      onPick={create}
      roadSignList={roadSignList}
      initialCategory={filter}
    />

    <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
      <DialogContent className="p-5">
        <DialogTitle className="text-base font-semibold">键盘快捷键</DialogTitle>
        <DialogDescription className="mt-1 text-xs text-muted-foreground">焦点在输入框里时不生效。</DialogDescription>
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[13px]">
          {SHORTCUTS.map(([keys, action]) => <ShortcutRow
            key={keys} keys={keys} action={action}
          />)}
        </dl>
      </DialogContent>
    </Dialog>

    <AlertDialog
      open={pendingDelete !== null}
      onOpenChange={open => !open && setPendingDelete(null)}
    >
      <AlertDialogContent className="w-[min(26rem,calc(100vw-2rem))] p-5">
        <AlertDialogTitle className="text-base font-semibold">删除“{pendingDelete ? signTitle(pendingDelete.sign) : ''}”？</AlertDialogTitle>
        <AlertDialogDescription className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
          有 {pendingDelete?.refs.length} 个标志用到了这块编号牌：
          {pendingDelete?.refs.slice(0, 4).map(sign => `“${signTitle(sign)}”`).join('、')}
          {(pendingDelete?.refs.length ?? 0) > 4 ? ' 等' : ''}。删除后它们会显示不出这块编号牌。删除后可撤销。
        </AlertDialogDescription>
        <div className="mt-5 flex justify-end gap-2">
          <AlertDialogCancel asChild><Button variant="outline" size="sm">取消</Button></AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button size="sm" className="bg-destructive text-white hover:bg-destructive/90 dark:text-background" onClick={() => {
              if (pendingDelete) {deleteNow(pendingDelete.sign)}
            }}>
              仍然删除
            </Button>
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>

    <Toast toast={toast} onDismiss={dismiss} />
    {offscreen.host}
  </>
}

function readBackground(): CanvasBackground {
  try {
    const value = localStorage.getItem(BACKGROUND_KEY)
    return value === 'dark' || value === 'checker' ? value : 'dots'
  } catch {
    return 'dots'
  }
}

function IconAction({
  label, disabled, onClick, children,
}: { label: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return <Button variant="ghost" size="icon" className="size-8 [&_svg]:size-4" disabled={disabled} onClick={onClick} aria-label={label} title={label}>
    {children}
  </Button>
}

function ShortcutRow({
  keys, action,
}: { keys: string; action: string }) {
  return <>
    <dt className="whitespace-nowrap">
      {keys.split(' / ').map((combo, index) => <span key={combo}>
        {index > 0 && <span className="mx-1 text-muted-foreground">/</span>}
        <kbd className="rounded border bg-muted px-1.5 py-0.5 font-sans text-[11px]">{combo}</kbd>
      </span>)}
    </dt>
    <dd className="text-muted-foreground">{action}</dd>
  </>
}

function EmptyState({
  onCreate,
}: { onCreate: () => void }) {
  return <div className="canvas-dots flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
    <BrandMark large />
    <div>
      <p className="text-[15px] font-semibold">还没有标志</p>
      <p className="mt-1 text-[13px] text-muted-foreground">从模板库选一种开始，所有模板都按 GB 5768.2—2022 绘制。</p>
    </div>
    <Button size="sm" onClick={onCreate}><Plus className="size-4" />新建标志</Button>
  </div>
}

/** 顶栏标识：一块小指路牌（带白边框和向上箭头）。 */
function BrandMark({
  large = false,
}: { large?: boolean }) {
  return <svg viewBox="0 0 24 24" className={large ? 'size-12' : 'size-6 shrink-0'} aria-hidden>
    <rect x="1" y="2" width="22" height="20" rx="4" className="fill-primary" />
    <rect x="3" y="4" width="18" height="16" rx="2.5" fill="none" strokeWidth="1.2" className="stroke-primary-foreground" />
    <path d="M12 6.5 16 11h-2.6v6.5h-2.8V11H8Z" className="fill-primary-foreground" />
  </svg>
}
