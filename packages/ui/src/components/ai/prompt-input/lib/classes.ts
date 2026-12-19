export const BOX_CLASS =
  'group/prompt-input-box @container/prompt-input-box relative flex w-full cursor-text flex-col gap-(--spacing-2xs) rounded-(--shape-card) border border-(--border-input) ' +
  'bg-[color-mix(in_srgb,var(--bg-surface-raised)_88%,transparent)] p-(--spacing-xs) shadow-(--shadow-lg) backdrop-blur-md transition-colors ' +
  'duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
  '[&:not(:focus-within):not([data-disabled])]:hover:border-(--border-strong) ' +
  'focus-within:outline-none focus-within:ring-2 focus-within:ring-(--ring-color) focus-within:ring-offset-2 focus-within:ring-offset-(--bg-canvas) ' +
  'data-[invalid]:border-(--danger-border) ' +
  'data-[disabled]:bg-(--bg-disabled) @max-2xl/prompt-input:contents'

export const FRAME_CLASS =
  'relative flex flex-col gap-(--spacing-xs) @max-2xl/prompt-input:grid @max-2xl/prompt-input:grid-cols-[auto_minmax(0,1fr)_auto] ' +
  '@max-2xl/prompt-input:items-center @max-2xl/prompt-input:gap-x-(--spacing-2xs) @max-2xl/prompt-input:pointer-coarse:gap-x-(--spacing-md) ' +
  '@max-2xl/prompt-input:gap-y-0 ' +
  '@max-2xl/prompt-input:rounded-(--shape-card) @max-2xl/prompt-input:border @max-2xl/prompt-input:border-(--border-input) ' +
  '@max-2xl/prompt-input:bg-[color-mix(in_srgb,var(--bg-surface-raised)_88%,transparent)] @max-2xl/prompt-input:p-(--spacing-xs) ' +
  '@max-2xl/prompt-input:shadow-(--shadow-lg) @max-2xl/prompt-input:backdrop-blur-md @max-2xl/prompt-input:focus-within:ring-2 ' +
  '@max-2xl/prompt-input:focus-within:ring-(--ring-color) @max-2xl/prompt-input:focus-within:ring-offset-2 ' +
  '@max-2xl/prompt-input:focus-within:ring-offset-(--bg-canvas) @max-2xl/prompt-input:has-[>[data-invalid]]:border-(--danger-border) @max-2xl/prompt-input:has-[>[data-disabled]]:bg-(--bg-disabled)'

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
  '@max-2xl/prompt-input:col-span-3 @max-2xl/prompt-input:row-start-3 @max-2xl/prompt-input:mb-(--spacing-2xs) @max-2xl/prompt-input:min-w-0'

export const FADE_CLASS =
  'data-[overflow]:[mask-image:linear-gradient(to_right,transparent,black_var(--prompt-input-fade-start),black_calc(100%-var(--prompt-input-fade-end)),transparent)] ' +
  'rtl:data-[overflow]:[mask-image:linear-gradient(to_left,transparent,black_var(--prompt-input-fade-start),black_calc(100%-var(--prompt-input-fade-end)),transparent)]'

export const FOOTER_CLASS =
  'm-0 flex min-w-0 flex-nowrap items-center gap-(--spacing-2xs) pointer-coarse:gap-(--spacing-sm) border-0 overflow-x-auto overflow-y-hidden ' +
  '-my-(--spacing-2xs) px-(--spacing-2xs) py-(--spacing-2xs) [scrollbar-width:none] [&>*]:shrink-0 ' +
  '@max-2xl/prompt-input:col-start-2 @max-2xl/prompt-input:row-start-4 @max-2xl/prompt-input:-mx-(--spacing-2xs) @max-2xl/prompt-input:-my-(--spacing-xs) @max-2xl/prompt-input:py-(--spacing-xs) ' +
  FADE_CLASS
