export const ROOT_CLASS =
  '@container/table ' +
  'data-[density=compact]:[&_td]:min-h-(--height-cell-sm) data-[density=compact]:[&_td]:py-(--spacing-2xs) ' +
  'data-[wrap]:[&_td]:whitespace-normal data-[wrap]:[&_td_.truncate]:whitespace-normal data-[wrap]:[&_td_.truncate]:break-words ' +
  'w-full flex-col data-[empty]:flex data-[empty]:flex-1 overflow-hidden rounded-(--shape-control) bg-(--bg-surface) text-(--text-default) text-body-sm ' +
  'data-[bordered]:border-(length:--border-width-default) data-[bordered]:border-solid data-[bordered]:border-(--border-default)'

export const EXPAND_TOGGLE_CLASS =
  'flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-(--shape-button) border-(length:--border-width-default) border-solid border-(--border-default) ' +
  'bg-(--bg-surface) text-(--text-default) transition-colors duration-moderate-01 ease-productive-entrance ' +
  'hover:bg-(--bg-canvas) motion-reduce:transition-none'

export const FADE_START_CLASS =
  'pointer-events-none absolute inset-y-0 start-0 z-5 hidden bg-gradient-to-l from-transparent to-(--bg-surface) ' +
  'group-data-[overflow-start]/scroll:block ' +
  'rtl:bg-gradient-to-r forced-colors:forced-color-adjust-none forced-colors:to-[Canvas]'

export const FADE_END_CLASS =
  'pointer-events-none absolute inset-y-0 end-0 z-5 hidden bg-gradient-to-r from-transparent to-(--bg-surface) to-[min(1.5rem,100%)] ' +
  'group-data-[overflow-end]/scroll:block ' +
  'rtl:bg-gradient-to-l forced-colors:forced-color-adjust-none forced-colors:to-[Canvas]'

export const FADE_END_HEAD_CLASS =
  'pointer-events-none absolute end-0 z-30 hidden bg-gradient-to-r from-transparent to-(--bg-surface) to-[min(1.5rem,100%)] ' +
  'group-data-[overflow-end]/scroll:block ' +
  'rtl:bg-gradient-to-l forced-colors:forced-color-adjust-none forced-colors:to-[Canvas]'

export const STACKED_ROW_CLASS =
  '@max-lg/table:flex-wrap @max-lg/table:py-(--spacing-2xs) @max-lg/table:before:hidden'

export const STACKED_LINES_ROW_CLASS =
  '@max-lg/table:flex-wrap @max-lg/table:gap-y-(--spacing-xs) @max-lg/table:py-(--spacing-md) @max-lg/table:before:hidden'

export const STACKED_CELL_CLASS =
  '@max-lg/table:static! @max-lg/table:shadow-none! @max-lg/table:before:hidden! @max-lg/table:after:hidden! @max-lg/table:[&>[data-slot=table-frozen-cue]]:hidden!'
