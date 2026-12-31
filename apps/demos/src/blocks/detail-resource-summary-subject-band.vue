<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tooltip from '@aziontech/ui/tooltip'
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
      <DropdownMenu
        v-if="menu.length"
        side="bottom"
        align="end"
        @select="(event, value) => emit('select', event, value)"
      >
        <DropdownMenu.Trigger>
          <Tooltip :content="actionsLabel">
            <IconButton
              icon="az az-ellipsis"
              variant="outline"
              size="medium"
              :aria-label="actionsLabel"
            />
          </Tooltip>
        </DropdownMenu.Trigger>
        <DropdownMenu.Group
          v-for="(group, index) in menu"
          :key="index"
        >
          <DropdownMenu.Item
            v-for="item in group"
            :key="item.value"
            :value="item.value"
            :label="item.label"
            :href="item.href"
          >
            <template #leading>
              <i
                :class="item.icon"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
      </DropdownMenu>
    </div>
  </div>
</template>
