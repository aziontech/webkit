<script setup lang="ts">
  import {
    computed,
    defineAsyncComponent,
    type FunctionalComponent,
    h,
    inject,
    onBeforeUnmount,
    useAttrs,
    useId
  } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { FieldInjectionKey } from '../injection-key'

  defineOptions({
    name: 'FieldLabel',
    inheritAttrs: false
  })

  export interface FieldLabelProps {
    /** Short explanation appended as a Hint glyph that opens it on click. Empty renders no glyph. */
    hint?: string
    /** Shows the Required marker without an enclosing Field, for a label set apart from its control. An enclosing Field's required sets it too. */
    required?: boolean
  }
  const props = withDefaults(defineProps<FieldLabelProps>(), {
    hint: '',
    required: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const Hint = defineAsyncComponent({
    loader: () => import('../../hint/hint.vue'),
    loadingComponent: () =>
      h('span', { 'aria-hidden': 'true', class: 'inline-flex size-5 shrink-0' }),
    delay: 0
  })

  const LabelRow: FunctionalComponent<{ wrap: boolean }> = (rowProps, { slots }) =>
    rowProps.wrap
      ? h(
          'span',
          {
            'data-slot': 'field-label-row',
            class: 'inline-flex w-fit items-center gap-(--spacing-2xs)'
          },
          slots['default']?.()
        )
      : slots['default']?.()

  const field = inject(FieldInjectionKey, null)
  const attrs = useAttrs()
  const { t } = useTranslate({ field: en.field })

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'field-label'
  })
  const htmlFor = computed(() => (attrs['for'] as string | undefined) ?? field?.controlId)
  const labelId = (attrs['id'] as string | undefined) ?? `field-label-${useId()}`
  if (field && !attrs['for']) onBeforeUnmount(field.register('label', labelId))
  const required = computed(() => props.required || (field?.required.value ?? false))
  if (field?.requiredId) onBeforeUnmount(field.register('required', field.requiredId))

  const ROOT_CLASS =
    'group/field-label inline-flex w-fit items-center gap-(--spacing-2xs) text-label-sm text-(--text-default) ' +
    'data-[disabled]:text-(--text-muted) ' +
    'group-data-[orientation=horizontal]/field:not-has-[>[data-slot=field]]:tap-label ' +
    'has-[>[data-slot=field]]:relative has-[>[data-slot=field]]:flex has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:cursor-pointer ' +
    'has-[>[data-slot=field]]:rounded-(--shape-button) has-[>[data-slot=field]]:border has-[>[data-slot=field]]:border-(--border-default) has-[>[data-slot=field]]:bg-(--bg-surface) ' +
    'has-[>[data-slot=field]]:p-(--spacing-sm) has-[>[data-slot=field]]:transition-colors has-[>[data-slot=field]]:duration-moderate-01 has-[>[data-slot=field]]:ease-productive-entrance ' +
    'motion-reduce:transition-none ' +
    'has-[>[data-slot=field]]:hover:bg-(--bg-hover) has-[>[data-slot=field]]:has-[:focus-visible]:outline-none has-[>[data-slot=field]]:has-[:focus-visible]:ring-2 ' +
    'has-[>[data-slot=field]]:has-[:focus-visible]:ring-(--ring-color) has-[>[data-slot=field]]:has-[:focus-visible]:ring-offset-1 ' +
    'has-[>[data-slot=field]]:has-[:focus-visible]:ring-offset-(--bg-canvas) has-[>[data-slot=field]]:has-[[data-checked]]:border-(--border-selected) ' +
    'has-[>[data-slot=field]]:has-[[data-checked]]:bg-(--primary-selected) has-[>[data-slot=field][data-disabled]]:cursor-not-allowed has-[>[data-slot=field][data-disabled]]:opacity-50 ' +
    'has-[>[data-slot=field][data-disabled]]:hover:bg-(--bg-surface)'
</script>

<template>
  <LabelRow :wrap="Boolean(hint)">
    <label
      v-bind="$attrs"
      data-slot="field-label"
      :id="labelId"
      :for="htmlFor"
      :data-testid="testId"
      :data-required="required || null"
      :data-disabled="field?.disabled.value || null"
      :class="ROOT_CLASS"
    >
      <slot />
      <span
        v-if="required"
        :data-testid="`${testId}__required`"
        aria-hidden="true"
        class="text-label-sm"
        >*</span
      >
      <span
        v-if="field?.required.value"
        :id="field.requiredId"
        :data-testid="`${testId}__required-text`"
        hidden
        >{{ t('field.required') }}</span
      >
    </label>
    <Hint
      v-if="hint"
      :content="hint"
      :data-testid="`${testId}__hint`"
    />
  </LabelRow>
</template>
