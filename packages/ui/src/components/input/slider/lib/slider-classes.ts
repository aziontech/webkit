export const ROOT_CLASS =
  'group flex min-w-0 gap-(--spacing-2xs) [--slider-accent:var(--accent)] [--slider-track:var(--bg-placeholder)] [--slider-track-border:transparent] ' +
  '[--slider-tick:var(--border-strong)] [--slider-label:var(--text-muted)] ' +
  'data-[orientation=horizontal]:w-full data-[orientation=horizontal]:flex-col data-[orientation=vertical]:h-40 data-[orientation=vertical]:w-max ' +
  'data-[readonly]:not-data-[disabled]:[--slider-accent:var(--text-muted)] ' +
  'data-[invalid]:not-data-[disabled]:[--slider-accent:var(--danger-mark)] data-[invalid]:not-data-[disabled]:[--slider-track-border:var(--danger-border)] ' +
  'data-[disabled]:[--slider-accent:var(--text-disabled)] data-[disabled]:[--slider-track:var(--bg-disabled)] data-[disabled]:[--slider-tick:var(--text-disabled)] ' +
  'data-[disabled]:[--slider-label:var(--text-disabled)]'

export const CONTROL_CLASS =
  'relative shrink-0 cursor-pointer touch-none select-none group-data-[readonly]:cursor-default group-data-[disabled]:cursor-not-allowed ' +
  'data-[orientation=horizontal]:h-6 data-[orientation=horizontal]:w-full data-[orientation=horizontal]:pointer-coarse:h-(--height-touch) ' +
  'data-[orientation=vertical]:h-full data-[orientation=vertical]:w-6 data-[orientation=vertical]:pointer-coarse:w-11'

export const TRACK_CLASS =
  'pointer-events-none absolute rounded-(--shape-control) bg-(--slider-track) inset-ring inset-ring-(--slider-track-border) ' +
  'data-[orientation=horizontal]:inset-x-0 data-[orientation=horizontal]:top-1/2 data-[orientation=horizontal]:h-1 data-[orientation=horizontal]:-translate-y-1/2 ' +
  'data-[orientation=vertical]:inset-y-0 data-[orientation=vertical]:start-1/2 data-[orientation=vertical]:w-1 data-[orientation=vertical]:-translate-x-1/2 ' +
  'data-[orientation=vertical]:rtl:translate-x-1/2'

export const FILL_CLASS =
  'absolute rounded-(--shape-control) bg-(--slider-accent) data-[orientation=horizontal]:inset-y-0 data-[orientation=vertical]:inset-x-0'

export const THUMB_CLASS =
  'absolute box-border size-4 rounded-(--shape-control) border border-(--slider-accent) bg-(--bg-surface) shadow-xs ' +
  'transition-colors duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
  'data-[orientation=horizontal]:top-1/2 data-[orientation=horizontal]:-translate-x-1/2 data-[orientation=horizontal]:-translate-y-1/2 data-[orientation=horizontal]:rtl:translate-x-1/2 ' +
  'data-[orientation=vertical]:start-1/2 data-[orientation=vertical]:-translate-x-1/2 data-[orientation=vertical]:translate-y-1/2 data-[orientation=vertical]:rtl:translate-x-1/2 ' +
  'data-[interactive]:not-has-[:focus-visible]:hover:ring-4 data-[interactive]:not-has-[:focus-visible]:hover:ring-(--bg-hover) ' +
  'data-[dragging]:not-has-[:focus-visible]:ring-4 data-[dragging]:not-has-[:focus-visible]:ring-(--bg-hover) ' +
  'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-(--ring-color) has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-(--bg-canvas)'

export const INPUT_CLASS =
  'pointer-events-none absolute inset-0 m-0 size-full appearance-none opacity-0 focus-visible:outline-none data-[orientation=vertical]:[writing-mode:vertical-lr]'

export const MARKS_CLASS =
  'flex gap-(--spacing-2xs) data-[orientation=horizontal]:w-full data-[orientation=horizontal]:flex-col data-[orientation=vertical]:h-full'

export const TICKS_CLASS =
  'relative data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5'

export const TICK_CLASS =
  'absolute bg-(--slider-tick) ' +
  'data-[orientation=horizontal]:top-0 data-[orientation=horizontal]:h-full data-[orientation=horizontal]:w-px ' +
  'data-[orientation=horizontal]:-translate-x-1/2 data-[orientation=horizontal]:rtl:translate-x-1/2 ' +
  'data-[orientation=horizontal]:start-[calc(var(--spacing)*2_+_(100%_-_var(--spacing)*4)*var(--slider-mark))] ' +
  'data-[orientation=vertical]:start-0 data-[orientation=vertical]:h-px data-[orientation=vertical]:w-full data-[orientation=vertical]:translate-y-1/2 ' +
  'data-[orientation=vertical]:bottom-[calc(var(--spacing)*2_+_(100%_-_var(--spacing)*4)*var(--slider-mark))]'

export const REFERENCES_CLASS =
  'grid data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full'

export const REFERENCE_CLASS =
  'relative col-start-1 row-start-1 w-max whitespace-nowrap text-label-sm text-(--slider-label) ' +
  'data-[orientation=horizontal]:start-[calc(var(--spacing)*2_+_(100%_-_var(--spacing)*4)*var(--slider-mark))] ' +
  'data-[orientation=horizontal]:data-[align=center]:-translate-x-1/2 data-[orientation=horizontal]:data-[align=end]:-translate-x-full ' +
  'data-[orientation=horizontal]:rtl:data-[align=center]:translate-x-1/2 data-[orientation=horizontal]:rtl:data-[align=end]:translate-x-full ' +
  'data-[orientation=vertical]:self-end data-[orientation=vertical]:translate-y-1/2 ' +
  'data-[orientation=vertical]:bottom-[calc(var(--spacing)*2_+_(100%_-_var(--spacing)*4)*var(--slider-mark))]'
