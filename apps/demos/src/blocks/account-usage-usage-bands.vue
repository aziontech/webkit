<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Progress from '@aziontech/ui/progress'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { formatUsage, NEAR_LIMIT, usagePercent } from './account-usage.usage-format'
  import type { UsageLimit } from './account-usage.vue'

  export interface UsageBandsProps {
    /** What the plan includes, with this cycle's usage, in the order the plan lists them. */
    limits: UsageLimit[]
    /** The plan the limits belong to. */
    plan: string
  }

  const props = defineProps<UsageBandsProps>()

  const UNGROUPED = 'Plan limits'

  const toRow = (limit: UsageLimit) => {
    const percent = usagePercent(limit)
    return {
      ...limit,
      percent,
      near: percent >= NEAR_LIMIT,
      usedLabel: formatUsage(limit.used, limit.unit),
      includedLabel: formatUsage(limit.included, limit.unit)
    }
  }

  const bands = computed(() => {
    const byGroup = new Map<string, ReturnType<typeof toRow>[]>()
    for (const limit of props.limits) {
      const group = limit.group || UNGROUPED
      byGroup.set(group, [...(byGroup.get(group) ?? []), toRow(limit)])
    }
    return [...byGroup].map(([label, rows]) => ({
      label,
      anchor: `usage-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      rows,
      nearCount: rows.filter((row) => row.near).length
    }))
  })

  const hint = computed(
    () =>
      `What ${props.plan || 'your plan'} includes each month and how much this cycle used. Usage past a limit is billed at the rate under it.`
  )
</script>

<template>
  <SettingsGroup
    v-for="band in bands"
    :key="band.label"
    :label="band.label"
    :hint="hint"
    :anchor="band.anchor"
    data-testid="usage-bands__band"
  >
    <template
      v-if="band.nearCount"
      #info
    >
      <Tag
        :label="`${band.nearCount} near limit`"
        severity="warning"
        icon="az az-triangle-alert"
        size="small"
        data-testid="usage-bands__near-count"
      />
    </template>
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            v-for="row in band.rows"
            :key="row.id"
            :title="row.label"
            :description="row.overage ?? ''"
            :data-near="row.near ? '' : undefined"
            data-testid="usage-bands__item"
          >
            <div class="flex w-full min-w-0 flex-col gap-(--spacing-xs)">
              <p
                class="text-end text-label-md whitespace-nowrap text-(--text-default) tabular-nums"
              >
                {{ row.usedLabel
                }}<span
                  class="px-(--spacing-2xs) text-(--text-muted)"
                  aria-hidden="true"
                  >/</span
                ><span class="sr-only"> of </span>{{ row.includedLabel }}
                <span class="ms-(--spacing-xs) text-(--text-muted)">{{ row.percent }}%</span>
              </p>
              <Progress
                :value="Math.min(row.percent, 100)"
                size="small"
                variant="rounded"
                :severity="row.near ? 'warning' : 'info'"
                :aria-label="`${row.label} used`"
              />
            </div>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
