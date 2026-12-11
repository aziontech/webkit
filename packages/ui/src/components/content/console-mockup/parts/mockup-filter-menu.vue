<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue'

  import IconButton from '../../../action/icon-button/icon-button.vue'
  import { useFilterMenuLabels } from '../../../data/filter-menu/composables/use-filter-menu-labels'
  import { ROW_CLASS } from '../../../data/filter-menu/lib/row-class'
  import FilterMenuRows from '../../../data/filter-menu/parts/filter-menu-rows.vue'
  import { isApplied } from '../../../data/filter-menu/summarize'
  import type { FilterMenuField, FilterMenuModel } from '../../../data/filter-menu/types'
  import Input from '../../../input/input/input.vue'

  defineOptions({ name: 'MockupFilterMenu' })

  interface Props {
    /** Fields the menu lists, as the FilterMenu it draws receives them. */
    fields: FilterMenuField[]
    /** Applied values per field id. */
    applied?: FilterMenuModel
    /** Id of the field whose values are listed; empty lists the fields. */
    field?: string
    /** Index of the row the pointer rests on; a negative index shows none. */
    highlighted?: number
  }

  const props = withDefaults(defineProps<Props>(), {
    applied: () => ({}),
    field: '',
    highlighted: -1
  })

  const { t, locale, optionsOf, summaryText } = useFilterMenuLabels()

  const panelEl = ref<HTMLElement | null>(null)

  const activeField = computed(() => props.fields.find((entry) => entry.id === props.field))
  const levelKey = computed(() => (props.field ? `values:${props.field}` : 'fields'))
  const summaryOf = (entry: FilterMenuField) => summaryText(props.applied, entry)

  const searchPlaceholder = computed(() =>
    activeField.value
      ? t('filterMenu.searchValues', {
          field: activeField.value.label.toLocaleLowerCase(locale.value)
        })
      : t('filterMenu.searchFields')
  )
  const searchLabel = computed(() =>
    activeField.value
      ? t('filterMenu.searchValuesLabel', { field: activeField.value.label })
      : t('filterMenu.searchFieldsLabel')
  )

  const enterFrom = computed(() =>
    props.field
      ? 'translate-x-[12%] rtl:-translate-x-[12%] opacity-0'
      : '-translate-x-[12%] rtl:translate-x-[12%] opacity-0'
  )
  const leaveTo = computed(() =>
    props.field
      ? '-translate-x-[12%] rtl:translate-x-[12%] opacity-0'
      : 'translate-x-[12%] rtl:-translate-x-[12%] opacity-0'
  )

  const mark = () => {
    panelEl.value?.querySelectorAll<HTMLElement>('[data-level]').forEach((level) => {
      const prefix = level.dataset['level'] === 'fields' ? 'field' : 'option'
      const current = level.dataset['level'] === levelKey.value
      level.querySelectorAll<HTMLElement>('[data-filter-row]').forEach((row, index) => {
        row.dataset['cursor'] = `${prefix}-${index}`
        row.toggleAttribute('data-highlighted', current && index === props.highlighted)
      })
    })
  }

  watch(() => [levelKey.value, props.highlighted, props.applied], mark, { flush: 'post' })
  onMounted(mark)

  const PANEL_CLASS =
    'flex w-fit min-w-(--container-3xs) max-w-(--container-xs) flex-col overflow-hidden rounded-(--shape-control) border border-(--border-default) ' +
    'bg-(--bg-surface-raised) shadow-(--shadow-sm) [&_[data-filter-row][data-highlighted]]:bg-(--bg-hover)'
</script>

<template>
  <div
    ref="panelEl"
    :class="PANEL_CLASS"
  >
    <div class="relative overflow-hidden">
      <Transition
        :enter-from-class="enterFrom"
        enter-active-class="transition-[translate,opacity] duration-moderate-01 ease-productive-entrance motion-reduce:transition-none"
        :leave-to-class="leaveTo"
        leave-active-class="absolute inset-x-0 top-0 transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
      >
        <div
          :key="levelKey"
          :data-level="levelKey"
          class="flex flex-col"
        >
          <div
            v-if="activeField"
            class="flex items-center gap-(--spacing-xs) border-b border-(--border-default) p-(--spacing-xs)"
          >
            <IconButton
              icon="az az-chevron-left"
              variant="outline"
              size="small"
              :aria-label="t('filterMenu.back')"
            />
            <bdi class="truncate text-label-sm text-(--text-default)">{{ activeField.label }}</bdi>
          </div>

          <div class="border-b border-(--border-default) p-(--spacing-xs)">
            <Input
              model-value=""
              size="medium"
              class="w-full"
              :placeholder="searchPlaceholder"
              :aria-label="searchLabel"
            >
              <template #leading>
                <i
                  class="az az-search"
                  aria-hidden="true"
                />
              </template>
            </Input>
          </div>

          <FilterMenuRows
            :fields="fields"
            :active-field="activeField"
            query=""
            :applied="applied"
            :locale="locale"
            :options-of="optionsOf"
            :summary-of="summaryOf"
            test-id="mockup-filter-menu"
          />

          <Transition
            enter-from-class="opacity-0"
            enter-active-class="transition-opacity duration-fast-02 ease-productive-entrance motion-reduce:transition-none"
          >
            <div
              v-if="activeField && isApplied(applied, activeField)"
              class="border-t border-(--border-default) p-(--spacing-2xs)"
            >
              <button
                type="button"
                :class="ROW_CLASS"
              >
                <i
                  class="az az-filter-off text-(--text-muted)"
                  aria-hidden="true"
                />
                <bdi class="truncate">{{
                  t('filterMenu.clear', { field: activeField.label })
                }}</bdi>
              </button>
            </div>
          </Transition>
        </div>
      </Transition>
    </div>
  </div>
</template>
