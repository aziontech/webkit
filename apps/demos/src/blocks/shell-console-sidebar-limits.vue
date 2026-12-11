<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import HoverCard from '@aziontech/ui/hover-card'
  import IconButton from '@aziontech/ui/icon-button'
  import Tag from '@aziontech/ui/tag'
  import { computed, useId } from 'vue'

  import { NEAR_LIMIT, type ShellConsoleLimit } from '../lib/plan-usage'
  import SidebarLimitRow from './shell-console-sidebar-limit-row.vue'

  const props = defineProps<{
    /** The plan's metered resources; the popover lists them by share used, highest first. */
    limits: ShellConsoleLimit[]
    /** Where the item leads: the app's usage page. */
    href: string
  }>()

  const emit = defineEmits<{
    /** Upgrade plan was pressed. */
    upgrade: [event: MouseEvent]
  }>()

  const numberFormat = new Intl.NumberFormat('en-US')

  const amount = (value: number, unit: string) =>
    unit === 'M' ? `${value}M` : `${numberFormat.format(value)} ${unit}`

  const rows = computed(() =>
    props.limits
      .map((limit) => {
        const percent = Math.round((limit.used / limit.included) * 100)
        return {
          id: limit.id,
          label: limit.label,
          percent,
          near: percent >= NEAR_LIMIT,
          used: amount(limit.used, limit.unit),
          included: amount(limit.included, limit.unit)
        }
      })
      .sort((a, b) => b.percent - a.percent)
  )

  const nearCount = computed(() => rows.value.filter((row) => row.near).length)

  const nearSummary = computed(() => {
    if (nearCount.value === 0) return 'All products within limits'
    return `${nearCount.value} ${nearCount.value === 1 ? 'product' : 'products'} near the limit`
  })

  const headingId = useId()
</script>

<template>
  <HoverCard
    side="end"
    align="end"
    :open-delay="150"
  >
    <HoverCard.Trigger>
      <span class="relative inline-flex">
        <IconButton
          :href="href"
          icon="az az-gauge"
          variant="ghost"
          size="medium"
          :aria-label="`Plan usage: ${nearSummary}`"
          data-testid="sidebar-limits"
        />
        <span
          v-if="nearCount"
          aria-hidden="true"
          data-testid="sidebar-limits__dot"
          class="pointer-events-none absolute end-(--spacing-2xs) top-(--spacing-2xs) size-1.5 rounded-full bg-(--warning-mark)"
        />
      </span>
    </HoverCard.Trigger>
    <HoverCard.Content data-testid="sidebar-limits__popover">
      <section
        :aria-labelledby="headingId"
        class="flex w-(--container-3xs) flex-col gap-(--spacing-xs)"
      >
        <div class="flex min-w-0 items-center justify-between gap-(--spacing-xs)">
          <h2
            :id="headingId"
            class="truncate text-label-sm text-(--text-muted)"
          >
            Plan usage
          </h2>
          <Tag
            v-if="nearCount"
            :label="`${nearCount} near limit`"
            severity="warning"
            icon="az az-triangle-alert"
            size="small"
          />
        </div>
        <ul
          :aria-label="`Plan usage, ${nearSummary}`"
          class="flex flex-col"
          data-testid="sidebar-limits__list"
        >
          <SidebarLimitRow
            v-for="row in rows"
            :key="row.id"
            :label="row.label"
            :used="row.used"
            :included="row.included"
            :percent="row.percent"
            :near="row.near"
          />
        </ul>
        <Button
          label="Upgrade plan"
          variant="secondary"
          size="small"
          data-testid="sidebar-limits__upgrade"
          @click="(event) => emit('upgrade', event)"
        />
      </section>
    </HoverCard.Content>
  </HoverCard>
</template>
