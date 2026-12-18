export const ITEM_CLASS =
  'group/item relative w-full min-w-0 shrink-0 ' +
  '[--conversation-history-row-end:var(--spacing-xs)] [--conversation-history-row-top:var(--conversation-history-item-actions-top,50%)] ' +
  'data-[rich]:[--conversation-history-row-top:var(--conversation-history-item-actions-top,--spacing(5))] ' +
  'data-[actions=1]:[--conversation-history-actions-width:--spacing(9)] data-[actions=2]:[--conversation-history-actions-width:--spacing(16)] ' +
  'pointer-coarse:data-[actions=2]:[--conversation-history-actions-width:--spacing(9)] ' +
  'data-[actions=custom]:[--conversation-history-actions-width:var(--conversation-history-item-actions-width,var(--spacing-xs))] ' +
  'pointer-coarse:data-[actions]:[--conversation-history-row-end:var(--conversation-history-actions-width)] ' +
  'pointer-fine:data-[actions]:hover:[--conversation-history-row-end:var(--conversation-history-actions-width)] ' +
  'pointer-fine:data-[actions]:focus-within:[--conversation-history-row-end:var(--conversation-history-actions-width)] ' +
  'pointer-fine:data-[actions]:data-[active]:[--conversation-history-row-end:var(--conversation-history-actions-width)] ' +
  'pointer-fine:data-[actions]:has-[[data-state=open]]:[--conversation-history-row-end:var(--conversation-history-actions-width)]'

export const BUTTON_CLASS =
  'relative flex h-8 pointer-coarse:min-h-11 w-full min-w-0 shrink-0 items-center gap-(--spacing-xs) rounded-(--shape-control) border-y border-transparent bg-clip-padding ' +
  'forced-colors:border-y-0 pe-(--conversation-history-row-end) py-(--spacing-2xs) ps-(--spacing-sm) text-start text-label-md ' +
  'text-(--text-default) transition-colors motion-reduce:transition-none focus-ring-offset ' +
  'not-data-[active]:group-hover/item:bg-(--bg-hover) not-data-[active]:group-has-[:focus-visible]/item:bg-(--bg-hover) data-[active]:bg-(--bg-selected) ' +
  'data-[description]:h-auto data-[description]:min-h-14 data-[description]:pointer-coarse:min-h-14 data-[description]:py-(--spacing-xs) ' +
  'data-[rich]:grid data-[rich]:grid-cols-[minmax(0,1fr)_auto] data-[rich]:content-center data-[rich]:gap-y-0'

export const ACTIONS_CLASS =
  'absolute end-(--spacing-2xs) top-(--conversation-history-row-top) ' +
  'flex -translate-y-1/2 items-center transition-opacity duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
  'pointer-fine:opacity-0 pointer-fine:group-hover/item:opacity-100 pointer-fine:group-focus-within/item:opacity-100 pointer-fine:group-data-[active]/item:opacity-100 ' +
  'pointer-fine:group-has-[[data-state=open]]/item:opacity-100'

export const PULLS_CLASS =
  'absolute end-(--conversation-history-row-end) top-(--conversation-history-row-top) flex -translate-y-1/2 items-center ' +
  'pointer-fine:group-data-[rich]/item:end-(--spacing-xs) pointer-fine:group-data-[rich]/item:top-[--spacing(9.625)] ' +
  'pointer-coarse:group-data-[rich]/item:top-[--spacing(9.75)]'

export const DESCRIPTION_CLASS =
  'flex min-w-0 items-center gap-(--spacing-2xs) text-body-xs text-(--text-muted) col-span-2 row-start-2 ' +
  'pointer-fine:me-[calc(var(--spacing-xs)-var(--conversation-history-row-end))] pointer-coarse:col-span-1'

export const META_CLASS =
  'flex shrink-0 items-center gap-(--spacing-xs) text-label-sm text-(--text-muted) ' +
  'in-data-[rich]:col-start-2 in-data-[rich]:row-start-1 pointer-coarse:in-data-[rich]:row-start-2 pointer-coarse:in-data-[rich]:justify-self-end'
