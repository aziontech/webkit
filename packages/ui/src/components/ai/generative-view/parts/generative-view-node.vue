<script setup lang="ts">
  import {
    type Component,
    computed,
    getCurrentInstance,
    inject,
    onErrorCaptured,
    ref,
    shallowRef,
    ssrContextKey,
    toRaw,
    watch
  } from 'vue'

  import type { GenerativeAction, GenerativeNode } from '../../../../utils/generative'
  import Skeleton from '../../../feedback/skeleton/skeleton.vue'
  import { useGenerativeViewHold } from '../composables/use-generative-view-hold'
  import { loadGenerativeComponent, resolvedGenerativeComponent } from '../lib/components'
  import { dev } from '../lib/dev'
  import { generativeViewHandlers } from '../lib/handlers'
  import { GENERATIVE_VIEW_PINNED_PROPS } from '../lib/pinned-props'
  import { generativeViewPlaceholder } from '../lib/placeholders'
  import type { GenerativeViewItem } from '../lib/plan'
  import GenerativeViewHeld from './generative-view-held.vue'
  import GenerativeViewNode from './generative-view-node.vue'
  import GenerativeViewNotice from './generative-view-notice.vue'

  defineOptions({ name: 'GenerativeViewNode', inheritAttrs: false })

  export interface GenerativeViewNodeProps {
    /** The planned node: a component, a placeholder or a notice. */
    item: GenerativeViewItem
    /** The view's test id, prefix of the placeholder and notice ids. */
    testId: string
  }

  const props = defineProps<GenerativeViewNodeProps>()

  const emit = defineEmits<{
    /** The reader activated a node that carries an action. */
    action: [event: MouseEvent | KeyboardEvent, action: GenerativeAction, node: GenerativeNode]
  }>()

  const prerendered = Boolean(inject(ssrContextKey, null) ?? getCurrentInstance()?.vnode.el)
  const component = shallowRef<Component | null>(null)
  const loadFailed = ref(false)
  const renderFailed = ref(false)

  const name = computed(() => (props.item.kind === 'text' ? '' : props.item.name))

  const placeholder = computed(() => generativeViewPlaceholder(name.value))

  const hold = useGenerativeViewHold(() =>
    props.item.kind === 'component' ? props.item.sources : []
  )

  const bound = computed<Record<string, unknown>>(() => {
    const item = props.item
    if (item.kind !== 'component') return {}
    const own = {
      ...item.props,
      ...GENERATIVE_VIEW_PINNED_PROPS[item.name],
      ...generativeViewHandlers(item.name, item.props)
    }
    return item.listener ? { ...own, [item.listener]: onActivate } : own
  })

  watch(
    () => (props.item.kind === 'component' ? props.item.name : ''),
    (next, previous) => {
      loadFailed.value = false
      const matchServer = prerendered && previous === undefined
      const cached = next && !matchServer ? resolvedGenerativeComponent(next) : null
      component.value = cached
      if (!next || cached) return
      loadGenerativeComponent(next).then(
        (loaded) => {
          if (name.value === next) component.value = loaded
        },
        (error: unknown) => {
          if (name.value !== next) return
          loadFailed.value = true
          if (dev) console.warn(`[azion-ui] GenerativeView: ${next} could not load.`, error)
        }
      )
    },
    { immediate: true }
  )

  watch(
    () => (props.item.kind === 'component' ? props.item.props : null),
    () => {
      renderFailed.value = false
    }
  )

  onErrorCaptured((error) => {
    renderFailed.value = true
    if (dev) console.warn(`[azion-ui] GenerativeView: ${name.value} failed to render.`, error)
    return false
  })

  function onActivate(event: MouseEvent | KeyboardEvent): void {
    const item = props.item
    if (item.kind !== 'component' || !item.node.action) return
    if (event.cancelable) event.preventDefault()
    if (item.props['disabled'] === true || item.props['loading'] === true) return
    const node = toRaw(item.node)
    if (node.action) emit('action', event, toRaw(node.action), node)
  }

  function onChildAction(
    event: MouseEvent | KeyboardEvent,
    action: GenerativeAction,
    node: GenerativeNode
  ): void {
    emit('action', event, action, node)
  }
</script>

<template>
  <GenerativeViewNotice
    v-if="item.kind === 'notice'"
    key="notice"
    :type="item.reason"
    :name="item.name"
    :prop="item.prop"
    :issue="item.issue"
    :test-id="testId"
  />
  <template v-else-if="item.kind === 'text'">{{ item.text }}</template>
  <GenerativeViewNotice
    v-else-if="item.kind === 'component' && (loadFailed || renderFailed)"
    key="failure"
    :type="loadFailed ? 'load' : 'render'"
    :name="item.name.slice(0, 64)"
    :test-id="testId"
  />
  <GenerativeViewHeld
    v-else-if="item.kind === 'component' && component && hold.held.value"
    key="held"
    :name="item.name.slice(0, 64)"
    :hosts="hold.hosts.value"
    :test-id="testId"
    @load="hold.load"
  />
  <component
    :is="component"
    v-else-if="item.kind === 'component' && component && item.children.length"
    v-bind="bound"
  >
    <template
      v-for="child in item.children"
      :key="child.id"
    >
      <template v-if="child.kind === 'text'">{{ child.text }}</template>
      <GenerativeViewNode
        v-else
        :item="child"
        :test-id="testId"
        @action="onChildAction"
      />
    </template>
  </component>
  <component
    :is="component"
    v-else-if="item.kind === 'component' && component"
    v-bind="bound"
  />
  <Skeleton
    v-else
    data-slot="generative-view-pending"
    :data-testid="`${testId}__pending`"
    :width="placeholder.width"
    :height="placeholder.height"
  />
</template>
