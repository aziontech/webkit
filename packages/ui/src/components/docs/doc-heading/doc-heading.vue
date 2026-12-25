<script setup lang="ts">
  import { computed, onMounted, onUpdated, ref, useAttrs } from 'vue'

  import {
    useHeadingNavigation,
    useHeadingOutline
  } from '../../../composables/use-heading-navigation'

  defineOptions({ name: 'DocHeading', inheritAttrs: false })

  export interface DocHeadingProps {
    /** Heading level; drives the tag and the prose type scale. */
    level?: 1 | 2 | 3 | 4
    /** In-page anchor: the heading's id, what the page rail's entry and the copied URL point at. */
    anchor?: string
    /** Fallback text when the default slot is empty. */
    label?: string
  }

  const props = withDefaults(defineProps<DocHeadingProps>(), {
    level: 2,
    anchor: '',
    label: ''
  })

  defineSlots<{
    /** The heading text. */
    default(): unknown
  }>()

  const attrs = useAttrs()
  const nav = useHeadingNavigation()

  const target = computed(() => props.anchor)

  const rootEl = ref<globalThis.HTMLElement | null>(null)
  const text = ref('')

  const readText = () => {
    text.value = rootEl.value?.textContent?.trim() ?? ''
  }

  onMounted(readText)
  onUpdated(readText)

  useHeadingOutline(rootEl, () =>
    target.value && (props.level === 2 || props.level === 3)
      ? { id: target.value, text: text.value || props.label, depth: props.level }
      : null
  )

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'doc-heading')

  const ANCHOR_ICON_CLASS =
    'az az-link ms-(--spacing-xs) inline-block align-middle text-label-md text-(--text-muted) opacity-0 transition-opacity duration-moderate-01 ease-productive-entrance ' +
    'group-hover/anchor:opacity-100 group-focus-visible/anchor:opacity-100 motion-reduce:transition-none'
</script>

<template>
  <component
    :is="`h${level}`"
    data-slot="doc-heading"
    ref="rootEl"
    v-bind="$attrs"
    :id="target || undefined"
    :data-doc-heading="level"
    :data-testid="testId"
    class="scroll-mt-(--spacing-lg)"
  >
    <a
      v-if="target"
      :href="`#${target}`"
      data-doc-anchor
      class="group/anchor relative rounded-(--shape-flat) text-inherit no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring-color)"
      @click="nav($event, { id: target })"
    >
      <span class="decoration-(--border-strong) underline-offset-4 group-hover/anchor:underline">
        <slot>{{ label }}</slot>
      </span>
      <i
        :class="ANCHOR_ICON_CLASS"
        aria-hidden="true"
      />
      <span
        aria-hidden="true"
        data-slot="touch-target"
        class="absolute inset-x-0 inset-y-[min(0rem,calc(50%-12px))] pointer-coarse:inset-[min(0rem,calc(50%-22px))]"
      />
    </a>
    <template v-else>
      <slot>{{ label }}</slot>
    </template>
  </component>
</template>
