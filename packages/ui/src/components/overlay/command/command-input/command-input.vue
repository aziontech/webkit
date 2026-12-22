<script setup lang="ts">
  import { computed, nextTick, ref, useAttrs, watch } from 'vue'

  import { useElementListener } from '../../../../composables/use-element-listener'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Button from '../../../action/button/button.vue'
  import Kbd from '../../../content/kbd/kbd.vue'
  import { useCommandContext } from '../composables/use-command-context'

  defineOptions({
    name: 'CommandInput',
    inheritAttrs: false
  })

  export interface CommandInputProps {
    /** Input placeholder text. Empty uses the locale catalog (`Search everything`). */
    placeholder?: string
    /** Accessible name for the search field. Falls back to the placeholder text. */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<CommandInputProps>(), {
    placeholder: '',
    ariaLabel: ''
  })

  const attrs = useAttrs()
  const { t } = useTranslate({ command: en.command })
  const placeholderText = computed(() => props.placeholder || t('command.placeholder'))
  const ctx = useCommandContext()
  const rowEl = ref<globalThis.HTMLElement | null>(null)
  const fieldEl = ref<globalThis.HTMLInputElement | null>(null)

  const onPage = computed(() => ctx.page.value !== '')
  const backLabel = computed(() => t('command.back', { page: ctx.pageHeading.value }))

  function focusField() {
    fieldEl.value?.focus()
  }

  function onRowMousedown(event: MouseEvent) {
    if (event.target instanceof Element && event.target.closest('input, button')) return
    event.preventDefault()
    focusField()
  }

  useElementListener(rowEl, 'mousedown', onRowMousedown)

  function goBack() {
    ctx.popPage()
    nextTick(focusField)
  }

  const fieldAttrs = computed(() => {
    const { 'onUpdate:modelValue': _listener, ...rest } = attrs
    return rest
  })

  function onInput(event: Event) {
    const value = (event.target as globalThis.HTMLInputElement).value
    ctx.setQuery(value)
    const listeners = attrs['onUpdate:modelValue']
    for (const listener of [listeners].flat()) {
      if (typeof listener === 'function') listener(value)
    }
  }

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'command-input')

  watch(
    () => ctx.isOpen.value,
    (open) => {
      if (!open) return
      nextTick(focusField)
    }
  )
</script>

<template>
  <div
    ref="rowEl"
    class="flex min-h-12 w-full items-center gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-md) pointer-coarse:min-h-14"
    :data-testid="testId"
    data-slot="command-input"
    :data-page="onPage ? ctx.page.value : undefined"
  >
    <Button
      v-if="onPage"
      variant="ghost"
      size="medium"
      icon="az az-chevron-left"
      :label="ctx.pageHeading.value"
      :aria-label="backLabel"
      :data-testid="`${testId}__previous`"
      class="max-w-[40%] shrink-0"
      @click="goBack"
    />
    <span
      v-else
      class="flex size-4 shrink-0 items-center justify-center text-(--text-muted)"
      aria-hidden="true"
    >
      <i class="az az-search text-label-md" />
    </span>
    <input
      ref="fieldEl"
      v-bind="fieldAttrs"
      :value="ctx.query.value"
      :placeholder="placeholderText"
      :aria-label="ariaLabel || placeholderText"
      type="text"
      class="min-w-0 flex-1 self-stretch bg-transparent text-body-md text-(--text-default) outline-none placeholder:text-(--text-muted)"
      data-autofocus
      role="combobox"
      autocomplete="off"
      spellcheck="false"
      :aria-expanded="ctx.isOpen.value"
      :aria-controls="ctx.listId"
      :aria-activedescendant="ctx.activeId.value"
      @input="onInput"
      @keydown="ctx.onInputKeydown"
    />
    <Kbd
      size="small"
      key-name="escape"
      aria-hidden="true"
      class="shrink-0 pointer-coarse:hidden!"
    />
  </div>
</template>
