<script setup lang="ts">
  import { useResizeObserver } from '@vueuse/core'
  import { computed, defineAsyncComponent, ref, useAttrs, useSlots } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { hasRenderedContent } from '../../../../utils/rendered-content'
  import Skeleton from '../../../feedback/skeleton/skeleton.vue'
  import { useKeyValueListContext } from '../composables/use-key-value-list-context'

  defineOptions({
    name: 'KeyValueListItem',
    inheritAttrs: false
  })

  export interface KeyValueListItemProps {
    /** The key, rendered in the term. */
    label: string
    /** Holds a long text to three lines with a Show more button, shown only when the text is longer. */
    expandable?: boolean
  }

  const props = withDefaults(defineProps<KeyValueListItemProps>(), { expandable: false })

  defineSlots<{
    /** The value: text or composed components. Shows the empty-value marker when omitted or empty. */
    default(): unknown
    /** Optional affordance after the label text inside the term, such as a Hint. */
    info(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ keyValueList: en.keyValueList })
  const slots = useSlots()
  const context = useKeyValueListContext()

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'key-value-list-item'
  )

  const hasValue = () => hasRenderedContent(slots['default']?.() ?? [])

  const Button = defineAsyncComponent(() => import('../../../action/button/button.vue'))

  const valueEl = ref<HTMLElement | null>(null)
  const expanded = ref(false)
  const cut = ref(false)

  useResizeObserver(valueEl, () => {
    const el = valueEl.value
    if (el && props.expandable && !expanded.value) cut.value = el.scrollHeight > el.clientHeight + 1
  })

  const onToggle = () => {
    expanded.value = !expanded.value
  }

  const ROOT_CLASS =
    'flex w-full min-w-0 max-w-full flex-col gap-(--spacing-2xs) ' +
    'not-data-[columns=1]:@[18rem]/facts:w-auto not-data-[columns=1]:@[18rem]/facts:min-w-[calc((100%-var(--spacing-lg))/2)] ' +
    'data-[columns=group]:@[33.5rem]/facts:w-full data-[columns=group]:@[33.5rem]/facts:min-w-0 ' +
    'data-[columns=3]:@[51rem]/facts:w-[calc((100%-2*var(--spacing-lg))/3)] data-[columns=3]:@[51rem]/facts:min-w-0 ' +
    'data-[columns=4]:@[51rem]/facts:w-[calc((100%-2*var(--spacing-lg))/3)] data-[columns=4]:@[51rem]/facts:min-w-0 ' +
    'data-[columns=4]:@[68.5rem]/facts:w-[calc((100%-3*var(--spacing-lg))/4)] ' +
    'data-[variant=split]:flex-row data-[variant=split]:flex-wrap data-[variant=split]:items-center data-[variant=split]:justify-between data-[variant=split]:gap-x-(--spacing-md)'

  const VALUE_CLASS =
    'flex min-w-0 flex-wrap items-center gap-(--spacing-xs) break-words text-body-sm text-(--text-default) ' +
    'pointer-coarse:data-[variant=split]:has-[a,button,input]:min-h-(--height-touch) ' +
    'data-[variant=split]:ms-auto data-[variant=split]:justify-end data-[variant=split]:text-end ' +
    '[--key-value-list-item-edge:left] rtl:[--key-value-list-item-edge:right] ' +
    'data-[variant=split]:[--key-value-list-item-edge:right] rtl:data-[variant=split]:[--key-value-list-item-edge:left]'

  const CONTENT_CLASS =
    'flex min-w-0 flex-wrap items-center gap-(--spacing-xs) [text-align:-webkit-match-parent] [text-align:match-parent] ' +
    '[justify-content:var(--key-value-list-item-edge)] ' +
    '[&_.truncate:not([data-copyable])]:overflow-visible [&_.truncate:not([data-copyable])]:whitespace-normal [&_.truncate:not([data-copyable])]:wrap-anywhere ' +
    'has-[>[data-slot=copy-text][data-bordered]]:flex-1 [&>[data-slot=copy-text][data-bordered]]:w-full ' +
    'has-[>[data-slot=copy-button]]:flex-nowrap has-[>[data-slot=copy-button]]:wrap-anywhere [&>[data-slot=copy-button]]:shrink-0 ' +
    '[&_[data-slot=copy-button]]:-my-(--spacing-2xs)'

  const TEXT_CLASS =
    'block min-w-0 text-pretty wrap-anywhere [text-align:-webkit-match-parent] [text-align:match-parent] data-[state=closed]:line-clamp-3'
</script>

<template>
  <div
    data-slot="key-value-list-item"
    v-bind="$attrs"
    :data-testid="testId"
    :data-variant="context.variant.value"
    :data-columns="
      context.variant.value === 'split' &&
      (context.columns.value === 2 || context.columns.value === 'group')
        ? 1
        : context.columns.value
    "
    :class="ROOT_CLASS"
  >
    <dt class="flex shrink-0 items-center gap-(--spacing-2xs) text-label-sm text-(--text-muted)">
      <span>{{ label }}</span>
      <slot name="info" />
    </dt>
    <dd
      :data-variant="context.variant.value"
      :class="VALUE_CLASS"
    >
      <Skeleton
        v-if="context.loading.value"
        :width="context.variant.value === 'split' ? '4rem' : '100%'"
      />
      <template v-else-if="expandable && hasValue()">
        <bdi
          ref="valueEl"
          dir="auto"
          :data-state="expanded ? 'open' : 'closed'"
          :data-testid="`${testId}__value`"
          :class="TEXT_CLASS"
          ><slot
        /></bdi>
        <Button
          v-if="cut"
          variant="ghost"
          size="small"
          :label="expanded ? t('keyValueList.showLess') : t('keyValueList.showMore')"
          :aria-expanded="expanded"
          :data-testid="`${testId}__toggle`"
          class="-ms-(--spacing-xs)"
          @click="onToggle"
        />
      </template>
      <bdi
        v-else-if="hasValue()"
        dir="auto"
        :class="CONTENT_CLASS"
        :data-testid="`${testId}__value`"
        ><slot
      /></bdi>
      <template v-else>
        <span
          aria-hidden="true"
          class="text-body-sm text-(--text-muted)"
          >—</span
        >
        <span class="sr-only">{{ t('keyValueList.notSet') }}</span>
      </template>
    </dd>
  </div>
</template>
