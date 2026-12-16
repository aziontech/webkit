export const FAVORITES = '\u0000favorites'

export const ITEM_CLASS =
  'w-full [&>[data-slot=content]]:flex-1 [&>[data-slot=content]]:gap-(--spacing-xs) data-[selected]:bg-(--bg-selected)'

export const ROW_CLASS =
  'group/row flex min-h-8 items-center rounded-(--shape-control) pe-(--spacing-xs) pointer-coarse:min-h-11 ' +
  'hover:bg-(--bg-hover) data-[selected]:bg-(--bg-selected)'

export const ROW_BUTTON_CLASS =
  'min-w-0 flex-auto before:hidden after:hidden [&>[data-slot=content]]:flex-1'

export const STAR_CLASS =
  'opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100 data-[active]:opacity-100 data-[active]:text-(--text-default)'

export const RAIL_CLASS = 'data-[active]:bg-(--bg-selected) data-[active]:text-(--text-default)'

export const BAR_CLASS =
  'pointer-events-none absolute end-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-(--primary) max-sm:inset-x-1.5 max-sm:top-auto max-sm:h-0.5 max-sm:w-auto'

export const NOTE_CLASS =
  'flex min-w-0 items-center gap-(--spacing-2xs) text-body-xs text-(--text-muted) ' +
  'data-[severity=warning]:[&>i]:text-(--warning-mark) data-[severity=danger]:[&>i]:text-(--danger-mark)'
