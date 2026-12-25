<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import type {
    GenerativeAction,
    GenerativeCatalog,
    GenerativeNode,
    GenerativeTree
  } from '../../../utils/generative'
  import { useGenerativeViewPlan } from './composables/use-generative-view-plan'
  import GenerativeViewNode from './parts/generative-view-node.vue'
  import GenerativeViewNotice from './parts/generative-view-notice.vue'

  defineOptions({ name: 'GenerativeView', inheritAttrs: false })

  export interface GenerativeViewProps {
    /** The view the model wrote: catalog components with their props as JSON, drawn in order. */
    tree: GenerativeTree
    /** The components the model may use. Without it the view loads the shipped catalog, `@aziontech/ui/catalog/generative.json`. */
    catalog?: GenerativeCatalog
    /** The tree is still arriving: incomplete nodes hold a placeholder instead of a notice, and the view is marked busy. */
    streaming?: boolean
    /** Accessible name of the view, such as Traffic for acme-store. Empty uses the built-in `Generated view`. */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<GenerativeViewProps>(), {
    catalog: undefined,
    streaming: false,
    ariaLabel: ''
  })

  const emit = defineEmits<{
    /** The reader activated a node that carries an action; check `action.name` against your allow-list before running anything. */
    action: [event: MouseEvent | KeyboardEvent, action: GenerativeAction, node: GenerativeNode]
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ generativeView: en.generativeView })
  const { plan, catalogLoad } = useGenerativeViewPlan(
    () => props.tree,
    () => props.catalog,
    () => props.streaming
  )

  const testId = computed(() => String(attrs['data-testid'] ?? 'generative-view'))

  const isEmpty = computed(() => catalogLoad.value !== 'error' && plan.value.result === 'empty')

  const role = computed(() => {
    if (isEmpty.value) return undefined
    return props.ariaLabel ? 'region' : 'group'
  })

  const name = computed(() => {
    if (isEmpty.value) return undefined
    return props.ariaLabel || t('generativeView.label')
  })

  function onAction(
    event: MouseEvent | KeyboardEvent,
    action: GenerativeAction,
    node: GenerativeNode
  ): void {
    emit('action', event, action, node)
  }

  const ROOT_CLASS =
    'grid min-w-0 max-w-full grid-cols-1 gap-(--layout-group-gap) ' +
    '[&>:is([data-slot=button],[data-slot=link],[data-slot=copy-button])]:justify-self-start ' +
    '[&>:is([data-slot=badge],[data-slot=tag],[data-slot=severity-tag])]:justify-self-start ' +
    '[&>:is([data-slot=priority-tag],[data-slot=status-code],[data-slot=kbd])]:justify-self-start'
</script>

<template>
  <div
    v-bind="$attrs"
    data-slot="generative-view"
    :data-testid="testId"
    :data-streaming="streaming || null"
    :data-empty="isEmpty || null"
    :role="role"
    :aria-label="name"
    :aria-busy="streaming ? 'true' : undefined"
    :class="ROOT_CLASS"
  >
    <GenerativeViewNotice
      v-if="catalogLoad === 'error'"
      key="catalog"
      type="catalog"
      :test-id="testId"
    />
    <GenerativeViewNotice
      v-else-if="plan.result === 'tooLarge'"
      key="too-large"
      type="tooLarge"
      :test-id="testId"
    />
    <template v-else>
      <GenerativeViewNode
        v-for="item in plan.items"
        :key="item.id"
        :item="item"
        :test-id="testId"
        @action="onAction"
      />
    </template>
  </div>
</template>
