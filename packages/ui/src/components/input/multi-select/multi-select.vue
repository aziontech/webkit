<script setup lang="ts" generic="TValue = unknown">
  import { computed, provide, ref, useAttrs } from 'vue'

  import { useSelectRoot } from '../../../composables/use-select-root'
  import { useTranslate } from '../../../composables/use-translate'
  import { FormValue } from '../parts/form-value'
  import {
    type MultiSelectCommitEvent,
    MultiSelectInjectionKey,
    type MultiSelectOptionItem,
    type MultiSelectSize,
    type MultiSelectVariant
  } from './injection-key'

  defineOptions({
    name: 'MultiSelect',
    inheritAttrs: false
  })

  const props = withDefaults(
    defineProps<{
      /** Initial open state when uncontrolled. */
      defaultOpen?: boolean
      /** Trigger placeholder shown when no option is selected. */
      placeholder?: string
      /** Size token; affects trigger height. */
      size?: MultiSelectSize
      /** Disables the trigger and prevents opening. */
      disabled?: boolean
      /** Marks the field read-only; selection visible, dropdown locked. */
      readonly?: boolean
      /** Marks the field as required; sets aria-required on the trigger. */
      required?: boolean
      /** Applies invalid border + ring tokens and aria-invalid on the trigger. */
      invalid?: boolean
      /** Custom formatter for the trigger label; receives the current modelValue array. */
      displayValue?: (value: TValue[]) => string
      /** Form field name: renders one hidden input per selected value, so a native form submits them; required then blocks an empty submit. */
      name?: string
      /** How the trigger shows the selection: joined labels, or one removable chip per value. */
      variant?: MultiSelectVariant
      /**
       * With variant chips, the most chips shown on one line before a +N more chip, fewer when the width
       * does not fit them (a ceiling with a width fit, as Ant Design maxTagCount number and responsive); 0
       * shows every chip and wraps.
       */
      chipLimit?: number
      /** Types in the trigger: the text filters the options, Backspace in an empty field removes the last value. */
      searchable?: boolean
      /** With searchable, hides options whose label does not contain the typed text. Turn off when the server filters on search. */
      filter?: boolean
      /** With searchable, offers typed text that matches no option as an Add row that emits create. */
      allowCustom?: boolean
      /** Options as data, rendered by the content through MultiSelectItem (and MultiSelectGroup by group) when it has no default slot. */
      options?: MultiSelectOptionItem<TValue>[]
    }>(),
    {
      defaultOpen: false,
      placeholder: '',
      size: 'medium',
      disabled: false,
      readonly: false,
      required: false,
      invalid: false,
      displayValue: undefined,
      name: '',
      variant: 'summary',
      chipLimit: 0,
      searchable: false,
      filter: true,
      allowCustom: false,
      options: () => []
    }
  )

  const emit = defineEmits<{
    search: [text: string]
    create: [event: MouseEvent | KeyboardEvent, value: string]
  }>()

  /** Two-way bound selection. Always an array; each item is the value of a selected option, typed as the bound array's items. */
  const model = defineModel<TValue[]>({ default: () => [] })

  /** Controlled open state for the dropdown. Use with v-model:open; while unbound the dropdown is uncontrolled and seeded by defaultOpen. */
  const openModel = defineModel<boolean>('open', { default: undefined as never })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const { locale } = useTranslate()

  const root = useSelectRoot('multi-select', props, openModel)

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'multi-select'
  })

  const query = ref('')

  const setQuery = (text: string) => {
    if (text === query.value) return
    query.value = text
    emit('search', text)
  }

  const setOpen = (value: boolean) => {
    if (root.locked()) return
    root.setOpen(value)
    if (!value) setQuery('')
  }

  const currentArray = (): unknown[] => (Array.isArray(model.value) ? model.value : [])

  const selectedSet = computed(() => new Set(currentArray()))

  const isSelected = (value: unknown): boolean => selectedSet.value.has(value)

  const toggleValue = (value: unknown) => {
    if (root.locked()) return
    const next = [...currentArray()]
    const index = next.indexOf(value)
    if (index === -1) next.push(value)
    else next.splice(index, 1)
    model.value = next as TValue[]
  }

  const labelOf = (value: unknown): string => root.labels.get(value) ?? String(value)

  const filled = computed(() => currentArray().length > 0)

  const labelsPending = computed(() => currentArray().some((value) => !root.labels.has(value)))

  const fold = (text: string) =>
    text
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLocaleLowerCase(locale.value)

  const needle = computed(() => fold(query.value.trim()))

  const filtering = computed(() => props.searchable && props.filter && needle.value !== '')

  const matches = (label: string): boolean => !filtering.value || fold(label).includes(needle.value)

  const rowLabels = () => root.rows.items.value.map((row) => row.data?.label.value ?? '')

  const visibleCount = computed(() => {
    const labels = rowLabels()
    if (!filtering.value) return labels.length
    return labels.filter((label) => fold(label).includes(needle.value)).length
  })

  const showCreate = computed(() => {
    if (!props.searchable || !props.allowCustom || needle.value === '') return false
    return !rowLabels().some((label) => fold(label) === needle.value)
  })

  const controlEl = ref<globalThis.HTMLElement | null>(null)
  const focusControl = () => {
    ;(controlEl.value ?? root.triggerEl.value)?.focus()
  }

  const create = (event: MultiSelectCommitEvent) => {
    const value = query.value.trim()
    if (!value || !showCreate.value) return
    setQuery('')
    emit('create', event, value)
  }

  const displayValueComputed = computed((): string => {
    const current = currentArray()
    if (props.displayValue) return props.displayValue(current as TValue[])
    if (current.length === 0) return ''
    return current.map(labelOf).join(', ')
  })

  provide(MultiSelectInjectionKey, {
    ...root,
    setOpen,
    modelValue: model,
    toggleValue,
    isSelected,
    placeholder: computed(() => props.placeholder),
    displayValue: displayValueComputed,
    filled,
    labelsPending,
    labelOf,
    variant: computed(() => props.variant),
    chipLimit: computed(() => Math.max(0, Math.floor(props.chipLimit))),
    searchable: computed(() => props.searchable),
    allowCustom: computed(() => props.allowCustom),
    options: computed(() => props.options),
    query,
    setQuery,
    matches,
    visibleCount,
    showCreate,
    create,
    controlEl,
    focusControl,
    navigate: ref<((key: string) => void) | null>(null)
  })
</script>

<template>
  <div
    v-bind="root.rootAttrs.value"
    :data-testid="testId"
    data-slot="multi-select"
    :data-filled="filled || null"
    :data-variant="variant"
    :class="attrs.class"
    class="relative inline-block w-full"
  >
    <slot />
    <FormValue
      :name="name"
      :value="model as unknown[]"
      :required="root.required.value"
      :disabled="root.disabled.value"
    />
  </div>
</template>
