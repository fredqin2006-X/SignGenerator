import {
  catalogEntry, categoryLabel,
} from '@/lib/catalog'
import type {
  Sign,
} from '@/lib/types'
import {
  specDefinition,
} from '@/signs/gb/registry'

import {
  CrossroadsSettings,
} from './settings/CrossroadsSettings'
import {
  DestinationDistanceSettings,
} from './settings/DestinationDistanceSettings'
import {
  FreeModeSettings,
} from './settings/FreeModeSettings'
import {
  IntersectionSettings,
} from './settings/IntersectionSettings'
import {
  RoundaboutSettings,
} from './settings/RoundaboutSettings'
import {
  SignSettings,
} from './settings/SignSettings'
import {
  SpecSettings,
} from './settings/SpecSettings'

interface InspectorProps {
  sign: Sign
  roadSignList: Sign[]
  expresswaySignList: Sign[]
  onChange: (updates: Partial<Sign>) => void
}

/** 右栏：标志名称、国标出处，以及按模板分派的设置面板。 */
export function Inspector({
  sign, roadSignList, expresswaySignList, onChange,
}: InspectorProps) {
  const entry = catalogEntry(sign.template)
  const spec = specDefinition(sign.template)
  return <aside className="flex h-full min-h-0 flex-col bg-background" aria-label="标志设置">
    <header className="shrink-0 border-b px-4 pb-3 pt-3">
      <div className="mb-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span>{entry ? categoryLabel(entry.category) : '标志'}</span>
        <span aria-hidden>›</span>
        <span className="truncate">{entry?.label ?? sign.template}</span>
      </div>
      <input
        value={sign.name}
        onChange={event => onChange({
          name: event.target.value,
        })}
        aria-label="标志名称"
        placeholder="标志名称"
        className="-mx-1.5 h-8 w-[calc(100%+0.75rem)] rounded-md border border-transparent bg-transparent px-1.5 text-[15px] font-semibold outline-none hover:border-border focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
      />
      {(spec || entry?.gb) && <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="rounded bg-accent px-1.5 py-0.5 font-medium text-accent-foreground">GB 5768.2</span>
        {spec ? <>
          <span>{spec.gb.code}</span>
          {spec.gb.clause && <span>· {spec.gb.clause}</span>}
          {spec.gb.figure && <span>· {spec.gb.figure.replace(/^图/, '图 ')}</span>}
          {spec.gb.drawing && <span>· 制作图例 {spec.gb.drawing}</span>}
        </> : <span>{entry?.approximate ? `参照 ${entry.gb}` : entry?.gb}</span>}
      </p>}
      {entry?.mergedInto && <p className="mt-2 rounded-md bg-muted px-2.5 py-1.5 text-[11px] leading-snug text-muted-foreground">
        这个模板已并入“{catalogEntry(entry.mergedInto)?.label}”。已有的标志可以继续编辑；新建请在模板库里选新模板。
      </p>}
    </header>
    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
      <Panel
        sign={sign}
        roadSignList={roadSignList}
        expresswaySignList={expresswaySignList}
        onChange={onChange}
      />
    </div>
  </aside>
}

function Panel({
  sign, roadSignList, expresswaySignList, onChange,
}: InspectorProps) {
  const spec = specDefinition(sign.template)
  if (spec) {
    return <SpecSettings
      definition={spec}
      config={sign.specConfig}
      roadSignList={roadSignList}
      onChange={specConfig => onChange({
        specConfig,
      })}
    />
  }
  switch (sign.template) {
    case 'free-mode':
      return <FreeModeSettings sign={sign} roadSignList={roadSignList} onChange={onChange} />
    case 'destination-distance':
      return <DestinationDistanceSettings
        sign={sign} roadSignList={roadSignList} onChange={onChange}
      />
    case 'roundabout-guidance':
      return <RoundaboutSettings sign={sign} roadSignList={roadSignList} onChange={onChange} />
    case 'crossroads-guidance':
      return <CrossroadsSettings sign={sign} roadSignList={roadSignList} onChange={onChange} />
    case 'intersection-guidance':
      return <IntersectionSettings sign={sign} roadSignList={roadSignList} onChange={onChange} />
    default:
      return <SignSettings
        sign={sign}
        onChange={onChange}
        expresswaySignList={expresswaySignList}
        ordinaryExitRoadSignList={roadSignList}
      />
  }
}
