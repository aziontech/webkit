<script setup lang="ts">
  import Item from '@aziontech/ui/item'
  import ListState from '@aziontech/ui/list-state'
  import { onRadioListKeydown, radioListTabIndex } from '@aziontech/ui/utils/radio-list'

  import type { ResourcePickerOption } from './create-resource-picker.vue'
  import PickerFirstPage from './create-resource-picker-picker-first-page.vue'
  import PickerWireRows from './create-resource-picker-picker-wire-rows.vue'

  export interface PickerOptionsPicker {
    /** The first page is loading and nothing shows yet. */
    firstPage: boolean
    /** The next page is loading. */
    loading: boolean
    /** The search text. */
    query: string
    /** The options on screen. */
    visible: ResourcePickerOption[]
    /** How many matches are not on screen yet. */
    remaining: number
    /** How many skeleton rows stand in for the next page. */
    nextBatch: number
    /** Shows the next page. */
    loadMore: (event: MouseEvent) => void
  }

  export interface PickerOptionsProps {
    /** The list and its paging. */
    picker: PickerOptionsPicker
    /** Accessible name of the list. */
    label: string
    /** Icon class of every option. */
    icon: string
    /** What shows when the search matches nothing. */
    noMatch: string
  }

  defineProps<PickerOptionsProps>()

  /** The value of the selected option. */
  const chosen = defineModel<string>({ default: '' })
</script>

<template>
  <div class="border-t border-(--border-default)">
    <PickerFirstPage v-if="picker.firstPage" />
    <template v-else>
      <div
        role="radiogroup"
        :aria-label="label"
      >
        <Item.List>
          <Item
            v-for="option in picker.visible"
            :key="option.value"
            size="small"
            clickable
            role="radio"
            @keydown="onRadioListKeydown"
            :aria-checked="option.value === chosen"
            :tabindex="
              radioListTabIndex(
                option.value,
                chosen,
                picker.visible.map((entry) => entry.value)
              )
            "
            @click="chosen = option.value"
          >
            <Item.Media>
              <span
                class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
              >
                <i
                  :class="[icon, 'text-body-md leading-none text-(--text-default)']"
                  aria-hidden="true"
                />
              </span>
            </Item.Media>
            <Item.Content>
              <Item.Title>{{ option.label }}</Item.Title>
              <Item.Description>{{ option.description }}</Item.Description>
            </Item.Content>
            <Item.Actions>
              <i
                v-if="option.value === chosen"
                class="az az-circle-on shrink-0 text-(--text-default)"
                aria-hidden="true"
              />
              <i
                v-else
                class="az az-circle shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
            </Item.Actions>
          </Item>

          <PickerWireRows
            v-if="picker.loading"
            :count="picker.nextBatch"
          />
        </Item.List>
      </div>

      <div class="px-(--spacing-sm) py-(--spacing-2xs) empty:hidden">
        <ListState
          size="small"
          :count="picker.visible.length"
          :filtered="Boolean(picker.query.trim())"
          :no-match="noMatch"
          :more-rows="picker.remaining > 0"
          :loading-more="picker.loading"
          @load-more="picker.loadMore"
        />
      </div>
    </template>
  </div>
</template>
