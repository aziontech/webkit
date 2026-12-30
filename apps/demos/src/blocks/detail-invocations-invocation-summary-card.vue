<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyText from '@aziontech/ui/copy-text'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import StatusIndicator, { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import {
    INVOCATIONS_COPY,
    type InvocationsCopy,
    invocationStatusLabel
  } from './detail-invocations.invocations-copy'
  import { formatInvocationTime } from './detail-invocations.invocations-format'
  import type { InvocationsFunction, InvocationsInvocation } from './detail-invocations.vue'

  export interface InvocationSummaryCardProps {
    /** The invocation the card describes. */
    run: InvocationsInvocation
    /** The function that ran. */
    fn: InvocationsFunction
    /** Recent invocations the Recent menu lists. */
    runs: InvocationsInvocation[]
    /** Color of the invocation status. */
    severity: StatusIndicatorSeverity
    /** The invocation is still running. */
    running: boolean
    /** The started, completed, duration and location facts. */
    facts: { label: string; value: string }[]
    /** Address of the Events page filtered to this invocation; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<InvocationsCopy>
  }

  const props = withDefaults(defineProps<InvocationSummaryCardProps>(), {
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    replay: [event: MouseEvent]
    pick: [id: string]
    'invocation-action': [
      event: globalThis.MouseEvent | globalThis.KeyboardEvent,
      value: DropdownMenuItemValue
    ]
  }>()

  const copy = computed<InvocationsCopy>(() => ({ ...INVOCATIONS_COPY, ...props.labels }))

  const { formatDate } = useLocale()
  const formatTime = (value: Date) => formatInvocationTime(formatDate, value)

  const FOOTER_BAND_CLASS =
    '@container/band flex bar-md flex-wrap items-center gap-x-(--spacing-md) gap-y-(--spacing-xs) border-t border-(--border-muted) bg-(--bg-canvas) px-(--spacing-md) '
</script>

<template>
  <Card :padded="false">
    <template #default>
      <div
        class="@container/band flex bar-lg flex-wrap items-center gap-x-(--spacing-md) gap-y-(--spacing-xs) px-(--spacing-md)"
      >
        <div
          class="flex min-w-0 flex-1 basis-(--container-2xs) flex-wrap items-center gap-(--spacing-xs)"
        >
          <i
            class="az az-functions shrink-0 text-body-lg text-(--text-muted)"
            aria-hidden="true"
          />
          <div class="flex min-w-0 max-w-1/2 shrink-0">
            <TableCellLink
              :label="fn.name"
              :href="`/functions/${fn.id}`"
              :destination="copy.functionsDestination"
            />
          </div>
          <span
            class="shrink-0 text-(--text-muted)"
            aria-hidden="true"
            >/</span
          >
          <span class="flex min-w-24 text-body-code-sm text-(--text-muted)">
            <CopyText
              :value="run.id"
              :aria-label="copy.copyInvocationId"
              size="small"
              :bordered="false"
            />
          </span>
          <StatusIndicator
            :severity="severity"
            :loading="running"
            :label="invocationStatusLabel(copy, run.status)"
            class="shrink-0"
          />
        </div>

        <div class="ms-auto flex shrink-0 items-center gap-(--spacing-xs)">
          <Button
            :label="copy.replay"
            variant="secondary"
            size="medium"
            icon="az az-replay"
            :disabled="running"
            @click="(event: MouseEvent) => emit('replay', event)"
          />

          <DropdownMenu
            side="bottom"
            align="end"
            @select="(_event, value) => emit('pick', String(value))"
          >
            <DropdownMenu.Trigger>
              <Tooltip :content="copy.recentTooltip">
                <Button
                  :label="copy.recent"
                  variant="outline"
                  size="medium"
                  icon="az az-history"
                />
              </Tooltip>
            </DropdownMenu.Trigger>

            <DropdownMenu.Group :label="copy.recentGroup">
              <DropdownMenu.Item
                v-for="option in runs"
                :key="option.id"
                :value="option.id"
                :label="option.id"
                :selected="option.id === run.id"
              >
                <template #trailing>
                  <span class="text-label-sm text-(--text-muted)">
                    {{ invocationStatusLabel(copy, option.status) }},
                    {{ formatTime(option.startedAt) }}
                  </span>
                </template>
              </DropdownMenu.Item>
            </DropdownMenu.Group>
          </DropdownMenu>

          <DropdownMenu
            side="bottom"
            align="end"
            @select="(event, value) => emit('invocation-action', event, value)"
          >
            <DropdownMenu.Trigger>
              <Tooltip :content="copy.actions">
                <IconButton
                  icon="az az-ellipsis"
                  variant="outline"
                  size="medium"
                  :aria-label="copy.actions"
                />
              </Tooltip>
            </DropdownMenu.Trigger>

            <DropdownMenu.Group>
              <DropdownMenu.Item
                value="settings"
                :label="copy.functionSettings"
              >
                <template #leading>
                  <i
                    class="az az-settings"
                    aria-hidden="true"
                  />
                </template>
              </DropdownMenu.Item>
              <DropdownMenu.Item
                v-if="eventsHref"
                value="events"
                :label="copy.viewInEvents"
                :href="eventsHref"
              >
                <template #leading>
                  <i
                    class="az az-real-time-events"
                    aria-hidden="true"
                  />
                </template>
              </DropdownMenu.Item>
            </DropdownMenu.Group>
          </DropdownMenu>
        </div>
      </div>

      <div
        class="grid grid-cols-2 gap-(--spacing-sm) border-t border-(--border-muted) px-(--spacing-md) py-(--spacing-md) sm:grid-cols-4"
      >
        <div
          v-for="fact in facts"
          :key="fact.label"
          class="flex min-w-0 flex-col gap-(--spacing-2xs)"
        >
          <span class="text-label-sm text-(--text-muted)">{{ fact.label }}</span>
          <div class="flex min-h-(--height-control-sm) min-w-0 items-center">
            <span class="min-w-0 break-words text-body-sm tabular-nums text-(--text-default)">
              <bdi>{{ fact.value }}</bdi>
            </span>
          </div>
        </div>
      </div>

      <div :class="FOOTER_BAND_CLASS">
        <div class="flex min-w-0 flex-1 basis-(--container-2xs) items-center gap-(--spacing-xs)">
          <i
            :data-severity="severity"
            class="az az-arrow-right shrink-0 text-(--text-muted) data-[severity=danger]:text-(--danger-mark) rtl:-scale-x-100"
            aria-hidden="true"
          />
          <span class="flex min-w-0 text-body-code-sm text-(--text-muted)">
            <CopyText
              :value="run.trigger"
              :aria-label="copy.copyTrigger"
              size="small"
              :bordered="false"
            />
          </span>
        </div>
        <span
          :data-severity="severity"
          class="min-w-0 text-body-xs text-(--text-muted) data-[severity=danger]:text-(--text-danger)"
        >
          <bdi>{{ run.outcome }}</bdi>
        </span>
      </div>
    </template>
  </Card>
</template>
