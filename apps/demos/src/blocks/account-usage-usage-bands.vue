<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Progress from '@aziontech/ui/progress'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { USAGE_COPY, type UsageCopy } from './account-usage.usage-copy'
  import { bandAnchor, formatUsage, NEAR_LIMIT, usagePercent } from './account-usage.usage-format'
  import type { UsageLimit } from './account-usage.vue'

  export interface UsageBandsProps {
    /** What the plan includes, with this cycle's usage, in the order the plan lists them. */
    limits: UsageLimit[]
    /** The plan the limits belong to. */
    plan: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UsageCopy>
  }

  const props = withDefaults(defineProps<UsageBandsProps>(), { labels: () => ({}) })

  const copy = computed<UsageCopy>(() => ({ ...USAGE_COPY, ...props.labels }))
  const { formatNumber } = useLocale()

  const toRow = (limit: UsageLimit) => {
    const percent = usagePercent(limit)
    return {
      ...limit,
      percent,
      near: percent >= NEAR_LIMIT,
      usedLabel: formatUsage(limit.used, limit.unit, formatNumber),
      includedLabel: formatUsage(limit.included, limit.unit, formatNumber)
    }
  }

  const bands = computed(() => {
    const byGroup = new Map<string, ReturnType<typeof toRow>[]>()
    for (const limit of props.limits) {
      const group = limit.group || ''
      byGroup.set(group, [...(byGroup.get(group) ?? []), toRow(limit)])
    }
    return [...byGroup].map(([group, rows]) => ({
      label: group || copy.value.ungrouped,
      anchor: bandAnchor(group || 'plan-limits'),
      rows,
      nearCount: rows.filter((row) => row.near).length
    }))
  })

  const hint = computed(() => copy.value.bandHint(props.plan))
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
        :label="copy.nearLimit(band.nearCount)"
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
                <bdi>{{ row.usedLabel }}</bdi
                ><span
                  class="px-(--spacing-2xs) text-(--text-muted)"
                  aria-hidden="true"
                  >/</span
                ><span class="sr-only">{{ copy.usedOf }}</span><bdi>{{ row.includedLabel }}</bdi>
                <span class="ms-(--spacing-xs) text-(--text-muted)"
                  ><bdi>{{ row.percent }}%</bdi></span
                >
              </p>
              <Progress
                :value="Math.min(row.percent, 100)"
                size="small"
                variant="rounded"
                :severity="row.near ? 'warning' : 'info'"
                :aria-label="copy.usedAriaLabel(row.label)"
              />
            </div>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
