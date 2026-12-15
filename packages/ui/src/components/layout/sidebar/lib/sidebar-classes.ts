import { cn } from '../../../../utils/cn'

export const NAV_CLASS =
  'flex h-full min-h-0 flex-1 flex-col [--sidebar-menu-item-ring-offset:var(--bg-surface)] [--sidebar-menu-ring-offset:var(--bg-surface)]'

const INNER_MOTION_CLASS =
  'transition-[translate,opacity] duration-moderate-02 ease-expressive-entrance ' +
  'data-[state=closed]:ease-productive-exit ' +
  'data-[resizing]:transition-none ' +
  'not-data-[settled]:transition-none ' +
  'motion-reduce:transition-none motion-reduce:translate-none'

const ICON_INNER_CLASS =
  'w-[calc(var(--sidebar-width)-1px)] data-[rail]:w-[calc(var(--sidebar-rail-width)-1px)] ' +
  'opacity-100 transition-opacity duration-moderate-02 ease-productive-exit data-[collapsing]:opacity-0 ' +
  'data-[entering]:animate-fade-in data-[entering]:transition-none ' +
  'motion-reduce:transition-none motion-reduce:animate-none'

export const sidebarInnerClass = (trackMode: boolean): string =>
  cn(
    'flex h-full min-h-0 w-full flex-col',
    trackMode
      ? ICON_INNER_CLASS
      : cn(
          'w-[calc(var(--sidebar-width)-1px)] translate-x-0 data-[state=closed]:-translate-x-full rtl:data-[state=closed]:translate-x-full opacity-100 data-[state=closed]:opacity-20',
          INNER_MOTION_CLASS
        )
  )

export const sidebarHeaderClass = (rail: boolean): string =>
  cn('w-full shrink-0 p-(--spacing-md)', rail ? 'overflow-hidden px-(--spacing-xs)' : undefined)

export const sidebarFooterRegionClass = (collapsible: boolean): string =>
  collapsible ? 'w-full shrink-0' : 'w-full shrink-0 px-(--spacing-md) pb-(--spacing-md)'

export const RESIZE_INDICATOR_CLASS =
  'pointer-events-none absolute inset-y-0 end-0 w-(--border-width-2) bg-(--accent) opacity-0 transition-opacity ' +
  'group-hover:opacity-100 group-focus-visible:opacity-100 ' +
  'group-data-[preview]:opacity-100 ' +
  'group-data-[resizing]:opacity-100 ' +
  'motion-reduce:transition-none'

export const EXPAND_CLASS =
  'group absolute inset-y-0 start-0 z-20 w-(--size-6) hover:w-(--size-10) focus-within:w-(--size-10)'

export const EXPAND_HINT_CLASS =
  'pointer-events-none absolute start-full top-1/2 -translate-y-1/2 translate-x-[calc(-1_*_var(--size-10))] ' +
  'rtl:translate-x-(--size-10) ps-(--spacing-2xs) opacity-0 transition-[translate,opacity] duration-moderate-02 ease-expressive-exit ' +
  'group-hover:translate-x-0 rtl:group-hover:translate-x-0 group-hover:opacity-100 group-hover:pointer-events-auto group-hover:ease-expressive-entrance ' +
  'group-focus-within:translate-x-0 rtl:group-focus-within:translate-x-0 group-focus-within:opacity-100 group-focus-within:pointer-events-auto ' +
  'group-focus-within:ease-expressive-entrance motion-reduce:transition-none motion-reduce:translate-none'

export const sidebarFooterBandClass = (
  collapsible: boolean,
  rail: boolean,
  hasFooter: boolean
): string | undefined => {
  if (!collapsible) return undefined
  if (rail) {
    return 'flex flex-col items-center gap-(--spacing-xs) border-t border-(--border-muted) px-(--spacing-xs) py-(--spacing-sm)'
  }
  return cn(
    'flex h-14 items-center gap-(--spacing-xs)',
    'border-t border-(--border-muted) px-(--spacing-md)',
    !hasFooter ? 'justify-end' : undefined
  )
}

export const sidebarFooterSlotClass = (collapsible: boolean, rail: boolean): string | undefined => {
  if (!collapsible) return undefined
  return rail ? 'flex min-w-0 justify-center' : 'min-w-0 flex-1'
}

const TRACK_MOTION_CLASS =
  'transition-[grid-template-columns] duration-moderate-02 ease-productive-entrance data-[state=closed]:ease-productive-exit ' +
  'data-[resizing]:transition-none not-data-[settled]:transition-none motion-reduce:transition-none'

const ICON_RAIL_CLASS =
  'grid w-fit grid-cols-[calc(var(--sidebar-width)-1px)] data-[state=closed]:grid-cols-[calc(var(--sidebar-rail-width)-1px)] ' +
  'data-[state=closed]:min-w-(--sidebar-rail-width)'

const COLUMN_RAIL_CLASS =
  'grid w-fit grid-cols-[calc(var(--sidebar-width)-1px)] data-[state=closed]:grid-cols-[0] ' +
  'data-[state=closed]:not-data-[collapsing]:border-e-0'

export const COLUMN_EXPAND_INDICATOR_CLASS = cn(RESIZE_INDICATOR_CLASS, 'start-0 end-auto')

export const COLUMN_EXPAND_CLASS =
  'group absolute inset-y-0 start-0 z-20 w-(--spacing-xs) cursor-col-resize touch-none outline-none focus-ring-inset'

export const sidebarRailClass = (track: 'icon' | 'column' | null, resizable: boolean): string =>
  cn(
    'relative shrink-0 overflow-hidden',
    track
      ? cn(track === 'icon' ? ICON_RAIL_CLASS : COLUMN_RAIL_CLASS, TRACK_MOTION_CLASS)
      : 'not-data-[leaving]:data-[state=closed]:border-e-0 not-data-[leaving]:has-[>div[data-state=closed]]:border-e-0 w-(--sidebar-width) ' +
          'not-data-[leaving]:has-[>div[data-state=closed]]:w-0 min-w-(--sidebar-min-width) not-data-[leaving]:has-[>div[data-state=closed]]:min-w-0',
    'data-[resizing]:min-w-0 max-w-(--sidebar-max-width)',
    resizable ? 'resize-x data-[hydrated]:resize-none' : undefined
  )

export const sidebarScrollClass = (hasHeader: boolean): string =>
  cn(
    'flex min-h-0 flex-1 flex-col gap-(--spacing-md) px-(--spacing-xs) py-(--spacing-md)',
    'scroll-py-(--spacing-2xs)',
    hasHeader ? 'pt-(--spacing-2xs)' : undefined
  )
