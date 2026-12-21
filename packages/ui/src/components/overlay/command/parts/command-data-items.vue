<script setup lang="ts">
  import { computed, inject, onBeforeUnmount, ref, watch } from 'vue'

  import { scrollParent } from '../../../../composables/use-lazy-chunks'
  import CommandGroup from '../command-group/command-group.vue'
  import CommandItem from '../command-item/command-item.vue'
  import { useCommandContext } from '../composables/use-command-context'
  import { CommandPageInjectionKey } from '../injection-key'
  import { commandDataSections, rankCommandData } from '../lib/command-data'

  defineOptions({ name: 'CommandDataItems' })

  const WINDOW = 40

  const ctx = useCommandContext()
  const itemPage = inject(CommandPageInjectionKey, '')

  const limit = ref(WINDOW)
  const sentinelEl = ref<HTMLElement | null>(null)

  const rows = computed(() =>
    ctx.page.value === itemPage ? rankCommandData(ctx.items.value, ctx.query.value) : []
  )
  const total = computed(() => rows.value.length)
  const more = computed(() => total.value > limit.value)
  const sections = computed(() => commandDataSections(rows.value.slice(0, limit.value)))

  function grow() {
    if (more.value) limit.value += WINDOW
  }

  function revealAll() {
    limit.value = Math.max(limit.value, total.value)
  }

  watch([ctx.query, ctx.page], () => {
    limit.value = WINDOW
  })

  let observer: IntersectionObserver | null = null

  watch(sentinelEl, (el) => {
    observer?.disconnect()
    observer = null
    if (!el || typeof IntersectionObserver === 'undefined') return
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) grow()
      },
      { root: scrollParent(el), rootMargin: '200px 0%' }
    )
    observer.observe(el)
  })

  const unregister = ctx.registerDataWindow({ total, more, grow, revealAll })
  onBeforeUnmount(() => {
    observer?.disconnect()
    unregister()
  })
</script>

<template>
  <template
    v-for="section in sections"
    :key="section.key"
  >
    <CommandGroup
      v-if="section.group !== null"
      :label="section.group"
    >
      <CommandItem
        v-for="row in section.rows"
        :key="row.item.value"
        :value="row.item.value"
        :description="row.item.description"
        :keywords="row.item.keywords"
        :disabled="row.item.disabled"
        :disabled-reason="row.item.disabledReason"
        :shortcut="row.item.shortcut"
        :aria-setsize="row.setSize"
        :aria-posinset="row.posInSet"
        >{{ row.item.label || row.item.value }}</CommandItem
      >
    </CommandGroup>
    <template v-else>
      <CommandItem
        v-for="row in section.rows"
        :key="row.item.value"
        :value="row.item.value"
        :description="row.item.description"
        :keywords="row.item.keywords"
        :disabled="row.item.disabled"
        :disabled-reason="row.item.disabledReason"
        :shortcut="row.item.shortcut"
        :aria-setsize="row.setSize"
        :aria-posinset="row.posInSet"
        >{{ row.item.label || row.item.value }}</CommandItem
      >
    </template>
  </template>
  <div
    v-if="more"
    :key="limit"
    ref="sentinelEl"
    aria-hidden="true"
    data-slot="command-sentinel"
    class="order-last h-px shrink-0"
  />
</template>
