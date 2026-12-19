<script setup lang="ts">
  import { computed, inject, nextTick, onScopeDispose, ref, useAttrs, watch } from 'vue'

  import { useElementListener } from '../../../../composables/use-element-listener'
  import { useListboxTrigger } from '../../../../composables/use-listbox-trigger'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Chip from '../../chip/chip.vue'
  import SelectTriggerButton from '../../select/parts/select-trigger-button.vue'
  import { MultiSelectInjectionKey } from '../injection-key'
  import { countFittingChips, naturalChipWidth } from '../lib/chip-fit'
  import { valueKey } from '../lib/value-key'

  defineOptions({
    name: 'MultiSelectTrigger',
    inheritAttrs: false
  })

  const ctx = inject(MultiSelectInjectionKey)
  if (!ctx) {
    throw new Error('MultiSelectTrigger must be used inside MultiSelect.')
  }

  defineSlots<{
    /** Leading adornment before the value (an icon). */
    leading(): unknown
    /** Content of each selected-value chip in variant chips, such as an avatar before the label; receives the value and its label. */
    chip(props: { value: unknown; label: string }): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'multi-select-trigger'
  })

  const { t } = useTranslate({ multiSelect: en.multiSelect })

  const wrapperAttrs = computed(() => {
    const {
      id: _id,
      'aria-label': _label,
      'aria-labelledby': _labelledby,
      'aria-describedby': _describedby,
      ...rest
    } = attrs
    return rest
  })

  const field = computed(() => ctx.variant.value === 'chips' || ctx.searchable.value)

  const flowEl = ref<globalThis.HTMLElement | null>(null)
  const wrapped = ref(false)
  const fit = ref(Number.POSITIVE_INFINITY)

  const selection = computed(() => ctx.modelValue.value ?? [])
  const collapsed = computed(() => ctx.variant.value === 'chips' && ctx.chipLimit.value > 0)
  const candidateChips = computed(() =>
    collapsed.value ? selection.value.slice(0, ctx.chipLimit.value) : selection.value
  )
  const shownCount = computed(() => Math.min(candidateChips.value.length, fit.value))
  const hiddenChips = computed(() => selection.value.length - shownCount.value)

  const measureWrap = () => {
    const line = ctx.controlEl.value?.offsetHeight ?? 0
    const flow = flowEl.value
    if (!flow || line === 0) {
      wrapped.value = false
      return
    }
    const style = globalThis.getComputedStyle(flow)
    const content =
      flow.scrollHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
    wrapped.value = content > line * 1.5
  }

  const measureFit = () => {
    const flow = flowEl.value
    if (!collapsed.value || !flow) {
      fit.value = Number.POSITIVE_INFINITY
      return
    }
    const style = globalThis.getComputedStyle(flow)
    const gap = parseFloat(style.columnGap) || 0
    const available =
      flow.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
    const control = ctx.controlEl.value
    const reserve = control ? parseFloat(globalThis.getComputedStyle(control).minWidth) || 0 : 0
    const chipEls = Array.from(flow.querySelectorAll<globalThis.HTMLElement>('[data-chip-index]'))
    const moreEl = flow.querySelector<globalThis.HTMLElement>('[data-chip-more]')
    const moreWidth = (moreEl?.offsetWidth ?? 0) + gap
    fit.value = countFittingChips({
      chipWidths: chipEls.map(naturalChipWidth),
      gap,
      available,
      reserve,
      moreWidth,
      overflow: selection.value.length > chipEls.length
    })
  }

  const measure = () => {
    measureFit()
    measureWrap()
  }

  let flowObserver: globalThis.ResizeObserver | null = null
  watch(flowEl, (el) => {
    flowObserver?.disconnect()
    flowObserver = el && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    if (el) flowObserver?.observe(el)
  })
  onScopeDispose(() => flowObserver?.disconnect())

  watch(
    () => [
      selection.value.length,
      collapsed.value,
      ctx.chipLimit.value,
      selection.value.map(ctx.labelOf).join('\n')
    ],
    async ([length], previous) => {
      await nextTick()
      measure()
      await nextTick()
      measureFit()
      const flow = flowEl.value
      if (flow && !collapsed.value && previous && Number(length) > Number(previous[0])) {
        flow.scrollTop = flow.scrollHeight
      }
    }
  )

  const inputPlaceholder = computed(() => {
    if (ctx.variant.value === 'summary' && ctx.filled.value) return ctx.displayValue.value
    return ctx.filled.value ? '' : ctx.placeholder.value
  })

  const removeChip = (value: unknown) => {
    if (ctx.locked()) return
    ctx.toggleValue(value)
    ctx.focusControl()
  }

  const onFieldClick = (event: globalThis.MouseEvent) => {
    if (ctx.locked()) return
    const target = event.target as globalThis.Element | null
    const button = target?.closest('button')
    if (button && button !== ctx.controlEl.value) return
    ctx.focusControl()
    if (ctx.searchable.value) ctx.setOpen(true)
    else ctx.setOpen(!ctx.open.value)
  }

  useElementListener(() => (field.value ? ctx.triggerEl.value : null), 'click', onFieldClick)

  const onInput = (event: Event) => {
    if (ctx.locked()) return
    ctx.setQuery((event.target as globalThis.HTMLInputElement).value)
    ctx.setOpen(true)
  }

  const openAndNavigate = (key: string) => {
    const edge = key === 'ArrowDown' ? 'Home' : 'End'
    const wasOpen = ctx.open.value
    ctx.setOpen(true)
    if (wasOpen) ctx.navigate.value?.(edge)
    else void nextTick(() => nextTick(() => ctx.navigate.value?.(edge)))
  }

  const onInputEscape = (event: globalThis.KeyboardEvent) => {
    if (ctx.open.value) {
      event.preventDefault()
      ctx.setOpen(false)
    } else if (ctx.query.value) {
      event.preventDefault()
      ctx.setQuery('')
    }
  }

  const onInputKeydown = (event: globalThis.KeyboardEvent) => {
    if (ctx.locked()) return
    const key = event.key
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault()
      openAndNavigate(key)
    } else if (key === 'Enter') {
      event.preventDefault()
      if (ctx.showCreate.value) ctx.create(event)
      else ctx.setOpen(true)
    } else if (key === 'Escape') {
      onInputEscape(event)
    } else if (key === 'Tab') {
      if (ctx.open.value) ctx.setOpen(false)
    } else if (key === 'Backspace' && !ctx.query.value && selection.value.length) {
      ctx.toggleValue(selection.value[selection.value.length - 1])
    }
  }

  const { onKeydown } = useListboxTrigger(ctx)

  const FIELD_ROOT_CLASS =
    'group relative flex w-full cursor-pointer items-center gap-(--spacing-2xs) rounded-(--shape-control) border border-(--border-input) bg-(--bg-surface) py-px data-[wrapped]:py-(--spacing-2xs) ' +
    'ps-(--spacing-2xs) pe-(--spacing-sm) text-label-sm text-(--text-default) transition-colors duration-moderate-01 ease-productive-entrance ' +
    'motion-reduce:transition-none hover:border-(--border-strong) ' +
    'has-[[data-control]:focus-visible]:ring-2 has-[[data-control]:focus-visible]:ring-(--ring-color) has-[[data-control]:focus-visible]:ring-offset-2 ' +
    'has-[[data-control]:focus-visible]:ring-offset-(--bg-canvas) ' +
    'data-[size=small]:min-h-7 data-[size=medium]:min-h-8 data-[size=large]:min-h-10 ' +
    'data-[invalid]:border-(--danger-border) data-[invalid]:has-[[data-control]:focus-visible]:ring-(--danger) ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:bg-(--bg-disabled) data-[disabled]:text-(--text-disabled) data-[disabled]:hover:border-(--border-input) ' +
    'data-[readonly]:cursor-default'

  const SEARCH_INPUT_CLASS =
    'h-6 min-w-16 flex-1 bg-transparent ps-(--spacing-2xs) text-label-sm pointer-coarse:text-body-md group-data-[filled]:min-w-8 ' +
    'group-data-[variant=chips]:pointer-coarse:h-11 group-data-[variant=chips]:pointer-coarse:min-w-11 ' +
    'text-(--text-default) outline-none placeholder:text-(--text-muted) data-[filled]:placeholder:text-(--text-default) ' +
    'disabled:cursor-not-allowed disabled:placeholder:text-(--text-disabled)'

  const CONTROL_CLASS =
    'h-6 min-w-4 flex-1 truncate pointer-coarse:h-11 pointer-coarse:min-w-11 ps-(--spacing-2xs) text-start text-label-sm ' +
    'text-(--text-muted) outline-none disabled:cursor-not-allowed group-data-[disabled]:text-(--text-disabled)'

  const FIELD_CHEVRON_CLASS =
    'az az-chevron-down shrink-0 text-(--text-muted) ' +
    'group-data-[disabled]:text-(--text-disabled) ' +
    'transition-transform duration-moderate-01 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[state=open]:rotate-180'

  const FLOW_CLASS =
    'relative -m-1 flex max-h-22 min-w-0 flex-1 flex-wrap items-center gap-(--spacing-2xs) overflow-y-auto overscroll-contain ' +
    'p-1 [scrollbar-width:thin] data-[chip-limit]:flex-nowrap data-[chip-limit]:overflow-hidden ' +
    'pointer-coarse:max-h-35 pointer-coarse:gap-x-(--spacing-sm) pointer-coarse:gap-y-0 pointer-coarse:pe-(--spacing-sm)'
</script>

<template>
  <SelectTriggerButton
    v-if="!field"
    v-bind="$attrs"
    :ctx="ctx"
    :test-id="testId"
    data-slot="multi-select-trigger"
  >
    <template #leading><slot name="leading" /></template>
  </SelectTriggerButton>
  <div
    v-else
    :ref="ctx.triggerEl"
    v-bind="{ ...wrapperAttrs, ...ctx.stateAttrs.value }"
    :data-testid="testId"
    data-slot="multi-select-trigger"
    :data-variant="ctx.variant.value"
    :data-searchable="ctx.searchable.value || null"
    :data-filled="ctx.filled.value || null"
    :data-wrapped="wrapped || null"
    :class="[FIELD_ROOT_CLASS, attrs.class]"
  >
    <span
      aria-hidden="true"
      data-slot="touch-target"
      class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
    />
    <slot name="leading" />
    <div
      ref="flowEl"
      data-slot="multi-select-trigger-flow"
      :data-chip-limit="collapsed || null"
      :class="FLOW_CLASS"
    >
      <template v-if="ctx.variant.value === 'chips'">
        <Chip
          v-for="(value, index) in candidateChips"
          :key="valueKey(value)"
          :label="ctx.labelOf(value)"
          :removable="!ctx.locked()"
          :disabled="ctx.disabled.value"
          :data-testid="index < shownCount ? `${testId}__chip` : `${testId}__chip-overflow`"
          :data-chip-index="index"
          :data-overflow="index >= shownCount || null"
          :inert="index >= shownCount || undefined"
          :aria-hidden="index >= shownCount || undefined"
          variant="filled"
          size="small"
          class="min-w-0 max-w-full shrink-0 pointer-coarse:my-2.5 first:shrink data-[overflow]:invisible data-[overflow]:absolute"
          @remove="removeChip(value)"
        >
          <slot
            name="chip"
            :value="value"
            :label="ctx.labelOf(value)"
          >
            <span
              :data-testid="`${testId}__chip-label`"
              class="truncate"
              >{{ ctx.labelOf(value) }}</span
            >
          </slot>
        </Chip>
        <Chip
          v-if="collapsed"
          :label="t('multiSelect.more', { count: hiddenChips || candidateChips.length })"
          :data-testid="hiddenChips > 0 ? `${testId}__more` : `${testId}__more-measure`"
          data-chip-more
          :data-overflow="hiddenChips === 0 || null"
          :inert="hiddenChips === 0 || undefined"
          :aria-hidden="hiddenChips === 0 || undefined"
          variant="outline"
          size="small"
          class="shrink-0 pointer-coarse:my-2.5 data-[overflow]:invisible data-[overflow]:absolute"
        />
      </template>
      <input
        v-if="ctx.searchable.value"
        :ref="ctx.controlEl"
        v-bind="ctx.controlAttrs($attrs)"
        :aria-label="(attrs['aria-label'] as string | undefined) ?? ctx.ariaLabel.value"
        data-control
        type="text"
        :value="ctx.query.value"
        :placeholder="inputPlaceholder"
        aria-autocomplete="list"
        :readonly="ctx.readonly.value"
        :data-filled="(ctx.variant.value === 'summary' && ctx.filled.value) || null"
        :data-testid="`${testId}__input`"
        autocomplete="off"
        :spellcheck="false"
        autocapitalize="none"
        autocorrect="off"
        :dir="ctx.query.value ? 'auto' : undefined"
        :class="SEARCH_INPUT_CLASS"
        @input="onInput"
        @keydown="onInputKeydown"
      />
      <button
        v-else
        :ref="ctx.controlEl"
        v-bind="ctx.controlAttrs($attrs)"
        data-control
        type="button"
        :aria-disabled="ctx.disabled.value || undefined"
        :data-testid="`${testId}__control`"
        @keydown="onKeydown"
        :class="CONTROL_CLASS"
      >
        <template v-if="!ctx.filled.value">{{ ctx.placeholder.value }}</template>
      </button>
    </div>
    <span
      aria-hidden="true"
      class="flex h-6 shrink-0 items-center group-data-[variant=chips]:pointer-coarse:h-11 group-data-[wrapped]:self-start"
    >
      <i
        :class="FIELD_CHEVRON_CLASS"
        :data-state="ctx.open.value ? 'open' : 'closed'"
        aria-hidden="true"
        :data-testid="`${testId}__chevron`"
      />
    </span>
  </div>
</template>
