'use client'
import {
  redirect, useParams,
} from 'next/navigation'

import {
  EditorShell,
} from '@/editor/EditorShell'
import {
  categoryForRoute,
} from '@/lib/catalog'

/** 旧版各分页网址（/signs、/free-mode 等）现在都进同一个编辑器，只是打开时的分类筛选不同。 */
export default function TabPage({
  defaultTab,
}: { defaultTab?: string }) {
  const params = useParams<{ tab: string }>()
  const tab = defaultTab ?? params.tab
  if (typeof tab !== 'string' || !categoryForRoute(tab)) {
    redirect('/signs')
  }
  return <EditorShell route={defaultTab ? undefined : tab} />
}
