<script setup lang="ts">
  import { computed, provide, useAttrs, useId, useSlots } from 'vue'

  import { useItemRegistry } from '../../../../composables/use-item-registry'
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { hasRenderedContent } from '../../../../utils/rendered-content'
  import Tag from '../../tag/tag.vue'
  import type { TutorialPanelTaskHandle, TutorialPanelTaskStatus } from '../injection-key'
  import { TutorialPanelTasksInjectionKey } from '../injection-key'

  defineOptions({
    name: 'TutorialPanelTasks',
    inheritAttrs: false
  })

  interface Props {
    /** The tutorial's name. */
    title?: string
    /** One line on what the reader will have done at the end; not rendered when empty. */
    description?: string
    /** The owner marks the whole tutorial done; renders a Completed tag beside the title. */
    completed?: boolean
  }

  withDefaults(defineProps<Props>(), {
    title: '',
    description: '',
    completed: false
  })

  defineSlots<{
    /** TutorialPanelTask items, in order. */
    default(): unknown
    /** The Start, Continue or Restart controls; the row is not rendered when empty. */
    actions(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ helpPanel: en.helpPanel, tutorialPanel: en.tutorialPanel })
  const slots = useSlots()
  const headingId = useId()

  const registry = useItemRegistry<() => TutorialPanelTaskStatus>()

  const total = computed<number>(() => registry.items.value.length)

  const complete = computed<number>(
    () => registry.items.value.filter((item) => item.data?.() === 'success').length
  )

  const register = (id: symbol, status: () => TutorialPanelTaskStatus): TutorialPanelTaskHandle => {
    const { index } = registry.register(id, status)
    return { index }
  }

  const { attach, unregister } = registry

  provide(TutorialPanelTasksInjectionKey, {
    register,
    attach,
    unregister,
    total,
    complete
  })

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'tutorial-panel-tasks'
  )

  const hasActions = () => hasRenderedContent(slots['actions']?.() ?? [])
</script>

<template>
  <section
    v-bind="$attrs"
    :aria-labelledby="title ? headingId : undefined"
    :data-testid="testId"
    :data-completed="completed || null"
    class="flex w-full flex-col gap-(--spacing-sm)"
  >
    <div class="flex w-full flex-col gap-(--spacing-xs)">
      <div
        v-if="title || completed"
        class="flex flex-wrap items-center gap-(--spacing-xs)"
      >
        <h3
          v-if="title"
          :id="headingId"
          class="text-title-sm text-(--text-default)"
        >
          {{ title }}
        </h3>
        <Tag
          v-if="completed"
          :data-testid="`${testId}__completed`"
          :label="t('tutorialPanel.completed')"
          severity="success"
          size="small"
        />
      </div>
      <p
        v-if="description"
        class="text-body-sm text-(--text-muted)"
      >
        {{ description }}
      </p>
      <p
        :data-testid="`${testId}__progress`"
        aria-live="polite"
        class="text-label-sm text-(--text-muted)"
      >
        {{ t('tutorialPanel.progress', { complete, total }) }}
      </p>
    </div>
    <ol class="flex w-full flex-col gap-(--spacing-sm)">
      <slot />
    </ol>
    <div
      v-if="hasActions()"
      :data-testid="`${testId}__actions`"
      class="flex flex-wrap items-center gap-(--spacing-xs)"
    >
      <slot name="actions" />
    </div>
  </section>
</template>
