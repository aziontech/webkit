<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import type { CollectionColumnPreference } from '../../../../composables/use-collection/lib/preferences'
  import type { CollectionPreferenceColumn } from '../../../../composables/use-collection/lib/types'
  import { useMediaQuery } from '../../../../composables/use-media-query'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Button from '../../../action/button/button.vue'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import DropdownMenu from '../../../navigation/dropdown-menu/dropdown-menu.vue'
  import DropdownMenuGroup from '../../../navigation/dropdown-menu/dropdown-menu-group/dropdown-menu-group.vue'
  import DropdownMenuItem from '../../../navigation/dropdown-menu/dropdown-menu-item/dropdown-menu-item.vue'
  import DropdownMenuTrigger from '../../../navigation/dropdown-menu/dropdown-menu-trigger/dropdown-menu-trigger.vue'
  import type { DropdownMenuItemValue } from '../../../navigation/dropdown-menu/injection-key'
  import type { CollectionControlsColumnGroup } from '../collection-controls.vue'
  import { groupColumns } from '../lib/column-groups'

  defineOptions({ name: 'CollectionControlsColumnsMenu', inheritAttrs: false })

  interface Props {
    /** The columns the menu lists: id, label and whether the column always shows. */
    columns: CollectionPreferenceColumn[]
    /** The headings the columns are listed under; empty, or one group with every column, reads Toggle columns. */
    groups?: CollectionControlsColumnGroup[]
    /** The list is not ready: the trigger is disabled. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { groups: () => [], disabled: false })

  const model = defineModel<CollectionColumnPreference[]>({ default: () => [] })

  const attrs = useAttrs()
  const { t } = useTranslate({ collectionControls: en.collectionControls })

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'collection-controls-columns-menu'
  })

  const wide = useMediaQuery('(min-width: 40rem)')
  const shown = computed(
    () => new Set(model.value.filter((column) => column.visible).map((column) => column.id))
  )

  const grouped = computed(() => {
    const groups = groupColumns(props.columns, props.groups)
    return groups.length > 1
      ? groups
      : [{ id: 'columns', label: t('collectionControls.toggleColumns'), columns: props.columns }]
  })

  const onSelect = (_event: Event, value: DropdownMenuItemValue) => {
    const id = String(value)
    model.value = model.value.map((column) =>
      column.id === id ? { id, visible: !column.visible } : column
    )
  }

  const label = computed<string>(() => t('collectionControls.columns'))
</script>

<template>
  <DropdownMenu
    v-bind="$attrs"
    :data-testid="testId"
    side="bottom"
    align="end"
    :disabled="disabled"
    @select="onSelect"
  >
    <DropdownMenuTrigger>
      <Button
        v-if="wide"
        :label="label"
        icon="az az-columns-3"
        variant="outline"
        size="medium"
        :disabled="disabled"
      />
      <IconButton
        v-else
        icon="az az-columns-3"
        variant="outline"
        size="medium"
        :aria-label="label"
        :disabled="disabled"
      />
    </DropdownMenuTrigger>
    <DropdownMenuGroup
      v-for="group in grouped"
      :key="group.id"
      :label="group.label"
    >
      <DropdownMenuItem
        v-for="column in group.columns"
        :key="column.id"
        type="checkbox"
        :value="column.id"
        :label="column.label"
        :selected="column.locked || shown.has(column.id)"
        :disabled="column.locked"
        :disabled-reason="column.locked ? t('collectionControls.alwaysShown') : ''"
      />
    </DropdownMenuGroup>
  </DropdownMenu>
</template>
