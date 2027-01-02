<script setup lang="ts">
  import IconButton from '@aziontech/ui/icon-button'
  import Select from '@aziontech/ui/select'
  import ToggleGroup, { type ToggleGroupOption } from '@aziontech/ui/toggle-group'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { SWITCHER_COPY, type SwitcherCopy } from './dashboard-switcher.switcher-copy'
  import type {
    DashboardSwitcherPeriod,
    DashboardSwitcherQuarter,
    DashboardSwitcherView
  } from './dashboard-switcher.vue'

  /** One group of dashboards in the switcher. */
  export interface SwitcherControlsGroup {
    /** The group label. */
    label: string
    /** The dashboards in the group. */
    views: DashboardSwitcherView[]
  }

  export interface SwitcherControlsProps {
    /** The dashboards, grouped as the switcher lists them. */
    groups: SwitcherControlsGroup[]
    /** The selected dashboard reads quarters instead of the shared period. */
    ownPeriod: boolean
    /** The periods of the period Select. */
    periodOptions: { value: DashboardSwitcherPeriod; label: string }[]
    /** The quarters a view with its own period offers. */
    quarters: ToggleGroupOption[]
    /** A refresh is in flight; the Refresh button spins. */
    refetching: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<SwitcherCopy>
  }

  const props = withDefaults(defineProps<SwitcherControlsProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
  }>()

  const view = defineModel<string>('view', { required: true })
  const quarter = defineModel<DashboardSwitcherQuarter>('quarter', { required: true })
  const period = defineModel<DashboardSwitcherPeriod>('period', { required: true })

  const copy = computed<SwitcherCopy>(() => ({ ...SWITCHER_COPY, ...props.labels }))

  const viewLabel = (value: string) =>
    props.groups.flatMap((group) => group.views).find((entry) => entry.value === value)?.label ?? ''

  const periodLabel = (value: string) =>
    props.periodOptions.find((option) => option.value === value)?.label ?? value
</script>

<template>
  <section
    :aria-label="copy.controls"
    class="flex min-w-0 flex-col gap-(--spacing-xs)"
  >
    <header class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
      <div class="w-full min-w-0 @min-[40rem]/dashboard:w-(--container-3xs)">
        <Select
          v-model="view"
          variant="ghost"
          size="medium"
          :display-value="viewLabel"
        >
          <Select.Trigger :aria-label="copy.dashboard">
            <template #leading>
              <i
                class="az az-chart-bar text-(--text-muted)"
                aria-hidden="true"
              />
            </template>
          </Select.Trigger>
          <Select.Content>
            <Select.Group
              v-for="group in groups"
              :key="group.label"
              :label="group.label"
            >
              <Select.Item
                v-for="option in group.views"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </Select.Item>
            </Select.Group>
          </Select.Content>
        </Select>
      </div>

      <div
        v-if="!ownPeriod"
        class="shrink-0"
      >
        <Select
          v-model="period"
          :options="periodOptions"
          size="medium"
          :display-value="periodLabel"
        >
          <Select.Trigger :aria-label="copy.period" />
          <Select.Content />
        </Select>
      </div>

      <ToggleGroup
        v-else
        v-model="quarter"
        :options="quarters"
        size="medium"
        :aria-label="copy.quarter"
      />

      <div class="ms-auto flex shrink-0 items-center">
        <Tooltip :content="copy.refresh">
          <IconButton
            icon="az az-refresh"
            variant="outline"
            size="medium"
            :aria-label="copy.refresh"
            :loading="refetching"
            @click="(event: MouseEvent) => emit('refresh', event)"
          />
        </Tooltip>
      </div>
    </header>
  </section>
</template>
