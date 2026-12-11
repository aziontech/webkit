<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import Timestamp from '@aziontech/ui/timestamp'
  import { computed } from 'vue'

  import type { ResourceDetailResource } from './resource-detail.vue'
  import SummaryFact from './resource-detail-summary-fact.vue'
  import SummaryFacts from './resource-detail-summary-facts.vue'
  import SummaryStateBand from './resource-detail-summary-state-band.vue'
  import SummarySubjectBand from './resource-detail-summary-subject-band.vue'

  export interface ResourceSummaryCardProps {
    /** The resource the card sums up. */
    resource: ResourceDetailResource
  }

  const props = defineProps<ResourceSummaryCardProps>()

  const emit = defineEmits<{
    action: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  defineSlots<{
    source(): unknown
    default(): unknown
  }>()

  const address = computed(() => `https://${props.resource.domain}`)
  const deployed = computed(() => props.resource.deploymentId !== '')

  const menu = [
    [{ value: 'copy-url', label: 'Copy URL', icon: 'az az-copy' }],
    [{ value: 'settings', label: 'Settings', icon: 'az az-settings' }]
  ]
</script>

<template>
  <Card :padded="false">
    <template #default>
      <SummarySubjectBand
        icon="az az-globe"
        :label="deployed ? resource.domain : ''"
        :href="deployed ? address : ''"
        :visit="deployed ? address : ''"
        actions-label="Resource actions"
        :menu="menu"
        @select="(event, value) => emit('action', event, value)"
      >
        <template
          v-if="!deployed"
          #subject
        >
          <span class="truncate text-body-sm text-(--text-muted)">Not deployed yet</span>
        </template>
      </SummarySubjectBand>

      <SummaryFacts>
        <SummaryFact
          label="Deployment"
          empty="None"
          class="lg:col-span-2"
        >
          <template v-if="deployed">
            <TableCellLink
              :label="resource.deploymentId"
              :href="resource.deploymentHref"
              destination="Deployments"
            />
            <Tag
              :label="resource.environment"
              severity="neutral"
              size="small"
              class="shrink-0"
            />
          </template>
        </SummaryFact>

        <SummaryFact
          label="Domains"
          empty="None"
          class="lg:col-span-2"
        >
          <div
            v-if="deployed"
            class="flex min-w-0"
          >
            <TableCellLink
              :label="resource.domain"
              :href="address"
            />
          </div>
        </SummaryFact>

        <SummaryFact
          label="Status"
          empty="Not deployed"
          value-class=""
          class="lg:col-span-2"
        >
          <StatusIndicator
            v-if="deployed"
            :severity="resource.statusSeverity"
            :label="resource.status"
          />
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
              :src="resource.createdByAvatar"
              :alt="resource.createdBy"
              :label="resource.createdBy"
              size="small"
              variant="square"
              class="shrink-0"
            />
            <span
              dir="auto"
              class="truncate text-(--text-default)"
              >{{ resource.createdBy }}</span
            >
            <span class="shrink-0 text-(--text-muted)">
              <Timestamp
                :value="resource.createdAt"
                format="relative"
              />
            </span>
          </span>
        </SummaryFact>

        <SummaryFact
          label="Source"
          value-class="gap-(--spacing-sm)"
          class="lg:col-span-2"
        >
          <slot name="source" />
        </SummaryFact>

        <SummaryFact
          label="Framework"
          class="lg:col-span-2"
        >
          <i
            :class="resource.frameworkIcon"
            class="shrink-0 text-body-lg"
            aria-hidden="true"
          />
          <span class="truncate text-body-sm text-(--text-default)">
            {{ resource.framework }}
          </span>
        </SummaryFact>
      </SummaryFacts>

      <SummaryStateBand docs="https://example.com/docs/cli">
        <slot />
      </SummaryStateBand>
    </template>
  </Card>
</template>
