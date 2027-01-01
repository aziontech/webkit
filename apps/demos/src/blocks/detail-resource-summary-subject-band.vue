<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import ResourceActions from '@aziontech/ui/resource-actions'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'

  /** One item of the actions menu. */
  export interface SummaryMenuItem {
    /** The value the menu emits. */
    value: string
    /** The item label. */
    label: string
    /** The leading glyph class. */
    icon: string
    /** Where the item goes; set, it is a link. */
    href?: string
    /** A destructive item, which the menu puts in its own last group. */
    severity?: 'danger'
  }

  export interface SummarySubjectBandProps {
    /** The glyph before the subject. */
    icon: string
    /** The primary link label. */
    label?: string
    /** Where the primary link goes. */
    href?: string
    /** Where the primary link goes, named in its tooltip. */
    destination?: string
    /** The address Visit opens in a new tab; empty draws no Visit. A narrow band hides it when the primary link opens the same address. */
    visit?: string
    /** Why Visit is unavailable yet; set, Visit stays in place but disabled with this reason. */
    visitDisabledReason?: string
    /** The accessible name and tooltip of the actions menu. */
    actionsLabel?: string
    /** The groups of the actions menu, on a page with no tabs; with tabs the menu is on the tabs line and this stays empty. */
    menu?: SummaryMenuItem[][]
    /** Address of the Events page filtered to the resource; left out, View logs is hidden. */
    logsHref?: string
    /** Address of the Metrics page filtered to the resource; left out, View metrics is hidden. */
    metricsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<SummarySubjectBandProps>(), {
    label: '',
    href: '',
    destination: '',
    visit: '',
    visitDisabledReason: '',
    actionsLabel: '',
    menu: () => [],
    logsHref: undefined,
    metricsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  defineSlots<{
    subject?(): unknown
    'subject-trailing'?(): unknown
    actions?(): unknown
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
</script>

<template>
  <div
    class="@container/band flex bar-lg flex-wrap items-center gap-x-(--spacing-md) gap-y-(--spacing-xs) px-(--spacing-md)"
  >
    <div
      class="flex min-w-0 flex-1 basis-(--container-3xs) items-center gap-(--spacing-2xs) @md/band:basis-(--container-2xs) @md/band:gap-(--spacing-xs)"
    >
      <i
        :class="icon"
        class="shrink-0 text-body-lg text-(--text-muted)"
        aria-hidden="true"
      />
      <slot name="subject">
        <div class="flex min-w-0">
          <TableCellLink
            :label="label"
            :href="href"
            :destination="destination"
          />
        </div>
      </slot>
      <slot name="subject-trailing" />
    </div>

    <div class="ms-auto flex shrink-0 items-center gap-(--spacing-xs)">
      <div
        v-if="visit"
        :data-duplicate="(!visitDisabledReason && href === visit) || null"
        class="flex @max-md/band:data-duplicate:hidden"
      >
        <Button
          :label="copy.visit"
          :aria-label="visitDisabledReason ? copy.visit : copy.visitNewTab"
          :href="visitDisabledReason ? '' : visit"
          :target="visitDisabledReason ? '_self' : '_blank'"
          :disabled="Boolean(visitDisabledReason)"
          :disabled-reason="visitDisabledReason"
          variant="secondary"
          size="medium"
          icon="az az-external-link"
        />
      </div>
      <slot name="actions" />
      <ResourceActions
        :label="actionsLabel"
        size="medium"
        :items="menu"
        :logs-href="logsHref"
        :metrics-href="metricsHref"
        @select="(event, value) => emit('select', event, value)"
      />
    </div>
  </div>
</template>
