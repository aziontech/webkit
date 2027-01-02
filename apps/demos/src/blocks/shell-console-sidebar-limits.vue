<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import HoverCard from '@aziontech/ui/hover-card'
  import IconButton from '@aziontech/ui/icon-button'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, useId } from 'vue'

  import { CONSOLE_COPY, type ConsoleCopy } from './shell-console.console-copy'
  import type { ShellConsoleLimit } from './shell-console.vue'
  import SidebarLimitRow from './shell-console-sidebar-limit-row.vue'

  const props = withDefaults(
    defineProps<{
      /** The plan's metered resources; the popover lists them by share used, highest first. */
      limits: ShellConsoleLimit[]
      /** Where the item leads: the app's usage page. */
      href: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ConsoleCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    /** Upgrade plan was pressed. */
    upgrade: [event: MouseEvent]
  }>()

  const NEAR_LIMIT = 80

  const { formatNumber } = useLocale()
  const copy = computed<ConsoleCopy>(() => ({ ...CONSOLE_COPY, ...props.labels }))

  const amount = (value: number, unit: string) =>
    unit === 'M' ? `${formatNumber(value)}M` : `${formatNumber(value)} ${unit}`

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

  const nearSummary = computed(() =>
    nearCount.value === 0 ? copy.value.withinLimits : copy.value.nearLimitSummary(nearCount.value)
  )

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
          :aria-label="copy.planUsageTrigger(nearSummary)"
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
            {{ copy.planUsage }}
          </h2>
          <Tag
            v-if="nearCount"
            :label="copy.nearLimitTag(nearCount)"
            severity="warning"
            icon="az az-triangle-alert"
            size="small"
          />
        </div>
        <ul
          :aria-label="copy.planUsageList(nearSummary)"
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
            :labels="labels"
          />
        </ul>
        <Button
          :label="copy.upgradePlan"
          variant="secondary"
          size="small"
          data-testid="sidebar-limits__upgrade"
          @click="(event: MouseEvent) => emit('upgrade', event)"
        />
      </section>
    </HoverCard.Content>
  </HoverCard>
</template>
