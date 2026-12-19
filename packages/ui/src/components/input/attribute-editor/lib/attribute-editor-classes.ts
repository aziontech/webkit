export const GROUP_CLASS =
  'relative grid min-w-0 grid-cols-1 gap-(--spacing-xs) data-[grouped]:@md/attribute-editor:grid-cols-[3rem_minmax(0,1fr)] ' +
  'data-[dragging]:rounded-(--shape-card) data-[dragging]:opacity-60 data-[dragging]:outline-dashed data-[dragging]:outline-2 data-[dragging]:outline-offset-2 data-[dragging]:outline-(--accent) ' +
  'data-[drop]:before:pointer-events-none data-[drop]:before:absolute data-[drop]:before:inset-x-0 data-[drop]:before:h-0.5 data-[drop]:before:bg-(--accent) ' +
  "data-[drop]:before:content-[''] data-[drop=before]:before:-top-(--spacing-xs) data-[drop=after]:before:-bottom-(--spacing-xs)"

export const BOX_CLASS =
  'flex min-w-0 flex-col gap-(--spacing-sm) ' +
  'data-[grouped]:rounded-(--shape-card) data-[grouped]:border data-[grouped]:border-(--border-default) data-[grouped]:bg-(--bg-mask) data-[grouped]:p-(--spacing-sm)'

export const GUTTER_CLASS =
  'flex w-12 shrink-0 justify-start data-[first]:hidden ' +
  '@md/attribute-editor:justify-center @md/attribute-editor:pt-(--spacing-sm) @md/attribute-editor:data-[first]:flex'

export const GROUP_FOOTER_CLASS =
  'flex flex-wrap items-center gap-(--spacing-sm) ' +
  'group-data-[fit=md]:@md/attribute-editor:ps-[calc(3rem+var(--spacing-xs))] group-data-[fit=xl]:@xl/attribute-editor:ps-[calc(3rem+var(--spacing-xs))] ' +
  'group-data-[fit=3xl]:@3xl/attribute-editor:ps-[calc(3rem+var(--spacing-xs))]'
