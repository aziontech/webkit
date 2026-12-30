<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tag from '@aziontech/ui/tag'
  import Timestamp from '@aziontech/ui/timestamp'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { eventsMenuItem, RESOURCE_COPY } from '../blocks/detail-resource.resource-copy'
  import SummaryFact from '../blocks/detail-resource-summary-fact.vue'
  import SummaryFacts from '../blocks/detail-resource-summary-facts.vue'
  import SummaryStateBand from '../blocks/detail-resource-summary-state-band.vue'
  import SummarySubjectBand from '../blocks/detail-resource-summary-subject-band.vue'
  import { ENVIRONMENT_LABEL, functionPath, type FunctionRecord } from '../lib/functions'
  import { eventsOf } from '../lib/observe'
  import { avatarOf } from '../lib/people'

  export interface FunctionSummaryCardProps {
    /** The function the card sums up. */
    record: FunctionRecord
  }

  const props = defineProps<FunctionSummaryCardProps>()

  const emit = defineEmits<{
    action: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  defineSlots<{ default(): unknown }>()

  const { formatNumber, formatRelativeTime } = useLocale()

  const base = computed(() => functionPath(props.record.name))
  const instances = computed(() =>
    props.record.instances === 1
      ? '1 instance'
      : `${formatNumber(props.record.instances)} instances`
  )

  const menu = computed(() => [
    [{ value: 'copy-id', label: 'Copy function ID', icon: 'az az-copy' }],
    [
      { value: 'invocations', label: 'Invocations', icon: 'az az-wave-pulse' },
      { value: 'source', label: 'Source files', icon: 'az az-folder' },
      { value: 'get-started', label: 'Deploy from the CLI', icon: 'az az-terminal' },
      ...eventsMenuItem(RESOURCE_COPY, eventsOf('function', props.record.name))
    ]
  ])
</script>

<template>
  <Card :padded="false">
    <template #default>
      <SummarySubjectBand
        icon="az az-functions"
        :label="record.name"
        :href="`${base}/invocations`"
        destination="Invocations"
        actions-label="Function actions"
        :menu="menu"
        @select="(event, value) => emit('action', event, value)"
      />

      <SummaryFacts>
        <SummaryFact
          label="Status"
          value-class=""
          class="lg:col-span-2"
        >
          <StatusIndicator
            :severity="record.active ? 'success' : 'neutral'"
            :label="record.active ? 'Active' : 'Inactive'"
          />
        </SummaryFact>

        <SummaryFact
          label="Runs on"
          class="lg:col-span-2"
        >
          <span class="min-w-0 text-body-sm text-(--text-default)">
            {{ ENVIRONMENT_LABEL[record.executionEnvironment] }}
          </span>
        </SummaryFact>

        <SummaryFact
          label="Runtime"
          class="lg:col-span-2"
        >
          <span class="min-w-0 text-body-sm text-(--text-default)">{{ record.runtime }}</span>
          <Tag
            label="index.js"
            severity="neutral"
            size="small"
            class="shrink-0"
          />
        </SummaryFact>

        <SummaryFact
          label="Instances"
          empty="None"
          class="lg:col-span-2"
        >
          <span
            v-if="record.instances"
            class="min-w-0 text-body-sm text-(--text-default)"
          >
            {{ instances }}
          </span>
        </SummaryFact>

        <SummaryFact
          label="Created"
          class="lg:col-span-2"
        >
          <span
            data-testid="resource-detail__created"
            class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm"
          >
            <Avatar
              :src="avatarOf(record.owner)"
              :alt="record.owner"
              :label="record.owner"
              size="small"
              variant="square"
              class="shrink-0"
            />
            <span
              dir="auto"
              class="min-w-0 text-(--text-default)"
              >{{ record.owner }}</span
            >
            <span class="shrink-0 text-(--text-muted)">
              <Timestamp
                :value="record.createdAt"
                format="relative"
              />
            </span>
          </span>
        </SummaryFact>

        <SummaryFact
          label="Last modified"
          class="lg:col-span-2"
        >
          <span class="min-w-0 text-body-sm text-(--text-default)">
            {{ formatRelativeTime(record.modifiedAt) }}
          </span>
        </SummaryFact>
      </SummaryFacts>

      <SummaryStateBand docs="https://example.com/docs/functions">
        <slot />
      </SummaryStateBand>
    </template>
  </Card>
</template>
