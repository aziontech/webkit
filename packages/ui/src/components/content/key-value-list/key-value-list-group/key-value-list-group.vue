<script setup lang="ts">
  import { computed, provide, useAttrs } from 'vue'

  import { useKeyValueListContext } from '../composables/use-key-value-list-context'
  import { KeyValueListInjectionKey } from '../injection-key'

  defineOptions({
    name: 'KeyValueListGroup',
    inheritAttrs: false
  })

  export interface KeyValueListGroupProps {
    /** The group's term, shown above its Items. */
    label: string
  }

  defineProps<KeyValueListGroupProps>()

  defineSlots<{
    /** The group's KeyValueList.Item children. */
    default(): unknown
  }>()

  const attrs = useAttrs()
  const context = useKeyValueListContext()
  provide(KeyValueListInjectionKey, {
    ...context,
    columns: computed(() => (context.columns.value === 1 ? 1 : 'group'))
  })

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'key-value-list-group'
  )

  const ROOT_CLASS =
    'flex w-full min-w-0 flex-col gap-(--spacing-sm) ' +
    'not-data-[columns=1]:@[33.5rem]/facts:w-[calc((100%-var(--spacing-lg))/2)] ' +
    'data-[columns=3]:@[51rem]/facts:w-[calc((100%-2*var(--spacing-lg))/3)] data-[columns=4]:@[51rem]/facts:w-[calc((100%-2*var(--spacing-lg))/3)] ' +
    'data-[columns=4]:@[68.5rem]/facts:w-[calc((100%-3*var(--spacing-lg))/4)]'
</script>

<template>
  <div
    data-slot="key-value-list-group"
    v-bind="$attrs"
    :data-testid="testId"
    :data-columns="context.columns.value"
    :class="ROOT_CLASS"
  >
    <dt class="text-heading-2xs text-(--text-default)">{{ label }}</dt>
    <dd class="min-w-0">
      <dl class="flex flex-wrap gap-x-(--spacing-lg) gap-y-(--spacing-sm)">
        <slot />
      </dl>
    </dd>
  </div>
</template>
