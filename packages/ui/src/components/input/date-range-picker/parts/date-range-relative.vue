<script setup lang="ts">
  import { useResizeObserver } from '@vueuse/core'
  import { nextTick, ref, watch } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import NumberInput from '../../number-input/number-input.vue'
  import Select from '../../select/select.vue'
  import SelectContent from '../../select/select-content/select-content.vue'
  import SelectItem from '../../select/select-item/select-item.vue'
  import SelectTrigger from '../../select/select-trigger/select-trigger.vue'
  import { DATE_RANGE_UNITS, type DateRangeUnit, type RelativeOption } from '../date-range'
  import type { DateRangePickerSize } from '../date-range-picker.vue'
  import { CUSTOM } from '../lib/range-draft'
  import { durationText, optionText, unitText } from '../lib/range-text'

  defineOptions({ name: 'DateRangeRelative', inheritAttrs: false })

  const props = defineProps<{
    uid: string
    testId: string
    size: DateRangePickerSize
    panelClass: string
    view: 'quick' | 'custom'
    options: RelativeOption[]
    quickRows: number
    draftKey: string
    offersAbsolute: boolean
    customAmount: string
    customUnit: DateRangeUnit
    parsedAmount: number | null
    invalid: boolean
    describedBy: string
  }>()

  const emit = defineEmits<{
    pick: [key: string]
    custom: []
    quick: []
    amount: [value: string]
    unit: [unit: DateRangeUnit | undefined]
  }>()

  const { t, locale } = useTranslate({ dateRangePicker: en.dateRangePicker })

  const quickEl = ref<HTMLFieldSetElement | null>(null)
  const stacked = ref(false)

  const fitColumns = async (): Promise<void> => {
    stacked.value = false
    await nextTick()
    const labels = quickEl.value?.querySelectorAll<HTMLElement>('[data-option-label]') ?? []
    stacked.value = [...labels].some((label) => label.scrollWidth > label.clientWidth + 0.5)
  }

  useResizeObserver(quickEl, () => {
    fitColumns()
  })
  watch([() => props.options, locale], () => fitColumns(), { flush: 'post' })

  const OPTION_CLASS =
    'group/option text-label-sm flex min-h-8 cursor-pointer items-center justify-between gap-(--spacing-xs) rounded-(--shape-control) px-(--spacing-xs) py-(--spacing-2xs) text-(--text-default) ' +
    'transition-colors duration-moderate-01 ease-productive-entrance hover:bg-(--bg-hover) has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-(--ring-color) has-[:focus-visible]:ring-inset ' +
    'data-[selected]:bg-(--bg-selected) ' +
    'motion-reduce:transition-none pointer-coarse:min-h-11'

  const CUSTOM_ROW_CLASS =
    'text-label-sm flex min-h-8 w-full cursor-pointer items-center gap-(--spacing-xs) rounded-(--shape-control) px-(--spacing-xs) py-(--spacing-2xs) text-start text-(--text-default) ' +
    'transition-colors duration-moderate-01 ease-productive-entrance hover:bg-(--bg-hover) focus-ring-inset ' +
    'data-[selected]:bg-(--bg-selected) ' +
    'motion-reduce:transition-none pointer-coarse:min-h-11'

  const VIEW_SWAP_CLASS =
    'transition-[grid-template-rows,opacity] duration-moderate-01 ease-productive-entrance motion-reduce:transition-none'

  const QUICK_GRID_CLASS =
    'grid grid-cols-1 gap-(--spacing-2xs) @[14rem]:not-data-[stacked]:grid-flow-col @[14rem]:not-data-[stacked]:grid-cols-2 ' +
    '@[14rem]:not-data-[stacked]:grid-rows-[repeat(var(--date-range-picker-quick-rows),auto)]'
</script>

<template>
  <div
    :data-size="size"
    :data-view="view"
    :class="panelClass"
    :data-testid="`${testId}__relative`"
  >
    <Transition
      :enter-active-class="VIEW_SWAP_CLASS"
      enter-from-class="grid-rows-[0fr] opacity-0"
      enter-to-class="grid-rows-[1fr] opacity-100"
      :leave-active-class="VIEW_SWAP_CLASS"
      leave-from-class="grid-rows-[1fr] opacity-100"
      leave-to-class="grid-rows-[0fr] opacity-0"
    >
      <div
        v-if="view === 'quick'"
        key="quick"
        class="grid shrink-0"
      >
        <div class="flex min-h-0 flex-col overflow-hidden">
          <div class="flex flex-col gap-(--spacing-xs) p-(--spacing-md)">
            <fieldset
              v-if="options.length"
              ref="quickEl"
              class="@container m-0 flex min-w-0 flex-col gap-(--spacing-2xs) border-0 p-0"
              :data-testid="`${testId}__quick`"
            >
              <legend
                :data-testid="`${testId}__legend`"
                class="text-label-sm float-start mb-(--spacing-2xs) w-full px-(--spacing-xs) text-(--text-muted)"
              >
                {{ t('dateRangePicker.quickRanges') }}
              </legend>
              <div
                :style="{
                  '--date-range-picker-quick-rows': quickRows
                }"
                :data-stacked="stacked || null"
                :data-testid="`${testId}__quick-grid`"
                :class="QUICK_GRID_CLASS"
              >
                <label
                  v-for="option in options"
                  :key="option.key"
                  :data-selected="draftKey === option.key || null"
                  :data-testid="`${testId}__option`"
                  :class="OPTION_CLASS"
                >
                  <input
                    :checked="draftKey === option.key"
                    type="radio"
                    :name="`${uid}-relative`"
                    :value="option.key"
                    :data-autofocus="(!offersAbsolute && draftKey === option.key) || null"
                    class="sr-only"
                    @change="emit('pick', option.key)"
                  />
                  <span
                    data-option-label
                    class="min-w-0 truncate"
                    >{{ optionText(t, option) }}</span
                  >
                  <i
                    class="az az-check invisible shrink-0 text-[length:inherit] leading-none text-(--text-default) group-data-[selected]/option:visible"
                    aria-hidden="true"
                  />
                </label>
              </div>
            </fieldset>

            <div
              :data-divided="options.length > 0 || null"
              class="data-[divided]:border-t data-[divided]:border-(--border-default) data-[divided]:pt-(--spacing-xs)"
            >
              <button
                :id="`${uid}-custom-range`"
                type="button"
                :data-selected="draftKey === CUSTOM || null"
                :data-autofocus="(!offersAbsolute && draftKey === CUSTOM) || null"
                :data-testid="`${testId}__custom-range`"
                :class="CUSTOM_ROW_CLASS"
                @click="emit('custom')"
              >
                <i
                  class="az az-sliders-horizontal shrink-0 text-[length:inherit] leading-none text-(--text-muted)"
                  aria-hidden="true"
                />
                <span class="min-w-0 flex-1 truncate">{{ t('dateRangePicker.custom') }}</span>
                <span
                  v-if="draftKey === CUSTOM && parsedAmount"
                  :data-testid="`${testId}__custom-value`"
                  class="shrink-0 whitespace-nowrap text-(--text-muted)"
                  >{{
                    durationText(locale, { amount: parsedAmount, unit: customUnit }, 'short')
                  }}</span
                >
                <i
                  class="az az-chevron-right shrink-0 text-[length:inherit] leading-none text-(--text-muted)"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        v-else
        key="custom"
        class="grid shrink-0"
      >
        <div class="flex min-h-0 flex-col overflow-hidden">
          <div class="flex flex-col gap-(--spacing-xs) p-(--spacing-md)">
            <button
              type="button"
              :data-testid="`${testId}__quick-ranges`"
              :class="CUSTOM_ROW_CLASS"
              @click="emit('quick')"
            >
              <i
                class="az az-chevron-left shrink-0 text-[length:inherit] leading-none text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="min-w-0 flex-1 truncate">{{
                t('dateRangePicker.showQuickRanges')
              }}</span>
            </button>
            <div
              role="group"
              :aria-labelledby="`${uid}-custom`"
              :data-selected="draftKey === CUSTOM || null"
              :data-testid="`${testId}__custom`"
              class="flex flex-col gap-(--spacing-xs) border-t border-(--border-default) pt-(--spacing-sm)"
            >
              <span
                :id="`${uid}-custom`"
                class="text-label-sm text-(--text-muted)"
                >{{ t('dateRangePicker.custom') }}</span
              >
              <div
                class="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-end gap-x-(--spacing-sm)"
              >
                <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
                  <label
                    :for="`${uid}-amount`"
                    class="text-label-sm text-(--text-muted)"
                    >{{ t('dateRangePicker.amount') }}</label
                  >
                  <NumberInput
                    :id="`${uid}-amount`"
                    :model-value="customAmount === '' ? null : Number(customAmount)"
                    nullable
                    :show-buttons="false"
                    :size="size"
                    :invalid="invalid"
                    :aria-describedby="describedBy || undefined"
                    :data-testid="`${testId}__amount`"
                    @update:model-value="emit('amount', $event === null ? '' : String($event))"
                  />
                </div>
                <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
                  <span
                    :id="`${uid}-unit-label`"
                    class="text-label-sm text-(--text-muted)"
                    >{{ t('dateRangePicker.unit') }}</span
                  >
                  <Select
                    :model-value="customUnit"
                    :size="size"
                    :aria-labelledby="`${uid}-unit-label`"
                    :data-testid="`${testId}__unit-select`"
                    @update:model-value="emit('unit', $event)"
                  >
                    <SelectTrigger
                      :id="`${uid}-unit`"
                      :data-testid="`${testId}__unit`"
                      class="pointer-coarse:h-11"
                    />
                    <SelectContent :data-testid="`${testId}__unit-list`">
                      <SelectItem
                        v-for="unit in DATE_RANGE_UNITS"
                        :key="unit"
                        :value="unit"
                        >{{ unitText(t, unit) }}</SelectItem
                      >
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
