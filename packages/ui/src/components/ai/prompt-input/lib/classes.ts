export const BOX_CLASS =
  'group/prompt-input-box @container/prompt-input-box relative flex w-full cursor-text flex-col gap-(--spacing-2xs) rounded-(--shape-card) border border-(--border-input) ' +
  'bg-[color-mix(in_srgb,var(--bg-surface-raised)_88%,transparent)] p-(--spacing-xs) shadow-(--shadow-lg) backdrop-blur-md transition-colors ' +
  'duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
  '[&:not(:focus-within):not([data-disabled])]:hover:border-(--border-strong) ' +
  'focus-within:outline-none focus-within:ring-2 focus-within:ring-(--ring-color) focus-within:ring-offset-2 focus-within:ring-offset-(--bg-canvas) ' +
  'data-[invalid]:border-(--danger-border) ' +
  'data-[disabled]:bg-(--bg-disabled) max-md:contents'

export const FRAME_CLASS =
  'relative flex flex-col gap-(--spacing-xs) max-md:grid max-md:grid-cols-[auto_minmax(0,1fr)_auto] max-md:items-center max-md:gap-x-(--spacing-2xs) max-md:pointer-coarse:gap-x-(--spacing-md) ' +
  'max-md:gap-y-0 ' +
  'max-md:rounded-(--shape-card) max-md:border max-md:border-(--border-input) max-md:bg-[color-mix(in_srgb,var(--bg-surface-raised)_88%,transparent)] max-md:p-(--spacing-xs) ' +
  'max-md:shadow-(--shadow-lg) max-md:backdrop-blur-md max-md:focus-within:ring-2 max-md:focus-within:ring-(--ring-color) max-md:focus-within:ring-offset-2 ' +
  'max-md:focus-within:ring-offset-(--bg-canvas) max-md:has-[>[data-invalid]]:border-(--danger-border) max-md:has-[>[data-disabled]]:bg-(--bg-disabled)'

export const DROP_CLASS =
  'pointer-events-none absolute inset-0 z-2 flex items-center justify-center rounded-[inherit] border-2 border-dashed border-(--border-selected) bg-(--bg-surface) text-label-md ' +
  "text-(--text-default) before:absolute before:inset-0 before:rounded-[inherit] before:bg-(--bg-selected) before:content-['']"

export const TEXTAREA_CLASS =
  'min-w-40 flex-1 basis-0 resize-none bg-transparent px-(--spacing-xs) py-(--spacing-2xs) text-body-md text-(--text-default) ' +
  'field-sizing-content overflow-y-auto min-h-[calc(var(--prompt-input-min-rows)*1lh+var(--spacing-2xs)*2)] max-h-[calc(var(--prompt-input-max-rows)*1lh+var(--spacing-2xs)*2)] ' +
  'pointer-coarse:min-h-[max(2.75rem,calc(var(--prompt-input-min-rows)*1lh+var(--spacing-2xs)*2))] ' +
  'placeholder:text-(--text-muted) outline-none disabled:cursor-not-allowed disabled:text-(--text-disabled) ' +
  'aria-disabled:cursor-not-allowed aria-disabled:text-(--text-disabled) ' +
  'group-data-[multiline]/prompt-input-box:order-first group-data-[multiline]/prompt-input-box:basis-full ' +
  'max-md:col-span-3 max-md:row-start-3 max-md:mb-(--spacing-2xs) max-md:min-w-0'

export const FOOTER_CLASS =
  'm-0 flex min-w-0 flex-wrap items-center gap-(--spacing-2xs) pointer-coarse:gap-(--spacing-sm) border-0 p-0 max-md:col-start-2 max-md:row-start-4 max-md:-mx-(--spacing-2xs) ' +
  'max-md:-my-(--spacing-xs) max-md:flex-nowrap max-md:overflow-x-auto max-md:overflow-y-hidden max-md:px-(--spacing-2xs) max-md:py-(--spacing-xs) ' +
  'max-md:[scrollbar-width:none] max-md:[&>*]:shrink-0 max-md:[mask-image:linear-gradient(to_right,black_calc(100%-var(--spacing-lg)),transparent)] ' +
  'rtl:max-md:[mask-image:linear-gradient(to_left,black_calc(100%-var(--spacing-lg)),transparent)]'
