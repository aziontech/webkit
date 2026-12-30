<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import type { ResourceDetailFact, ResourceDetailResource } from '../detail-resource.vue'
  import { eventsMenuItem, RESOURCE_COPY, type ResourceCopy } from '../resource-copy'
  import SummaryCreated from './summary-created.vue'
  import SummaryFact from './summary-fact.vue'
  import SummaryFacts from './summary-facts.vue'
  import SummaryModified from './summary-modified.vue'
  import SummaryStateBand from './summary-state-band.vue'
  import SummarySubjectBand from './summary-subject-band.vue'

  export interface ResourceSummaryCardProps {
    /** The resource the card sums up. */
    resource: ResourceDetailResource
    /** Address of the Events page filtered to this resource; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ResourceSummaryCardProps>(), {
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    action: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  defineSlots<{
    source(): unknown
    default(): unknown
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const address = computed(() => `https://${props.resource.domain}`)
  const missing = (fact: ResourceDetailFact) => props.resource.unavailable?.includes(fact) ?? false
  const deployed = computed(() => !missing('deployment') && props.resource.deploymentId !== '')
  const addressed = computed(() => deployed.value && !missing('domains'))
  const createdKnown = computed(() => !missing('created'))

  const menu = computed(() => [
    [{ value: 'copy-url', label: copy.value.copyUrl, icon: 'az az-copy' }],
    [
      { value: 'settings', label: copy.value.settings, icon: 'az az-settings' },
      ...eventsMenuItem(copy.value, props.eventsHref)
    ]
  ])
</script>

<template>
  <Card
    data-block="detail/detail-resource"
    :padded="false"
  >
    <template #default>
      <SummarySubjectBand
        icon="az az-globe"
        :label="addressed ? resource.domain : ''"
        :href="addressed ? address : ''"
        :visit="addressed ? address : ''"
        :actions-label="copy.resourceActions"
        :menu="menu"
        :labels="labels"
        @select="(event, value) => emit('action', event, value)"
      >
        <template
          v-if="!addressed"
          #subject
        >
          <span class="truncate text-body-sm text-(--text-muted)">{{
            missing('deployment') || missing('domains')
              ? copy.addressUnavailable
              : copy.notDeployedYet
          }}</span>
        </template>
      </SummarySubjectBand>

      <SummaryFacts>
        <SummaryFact
          :label="copy.deployment"
          :empty="missing('deployment') ? copy.notAvailable : copy.none"
          class="lg:col-span-2"
        >
          <template v-if="deployed">
            <TableCellLink
              :label="resource.deploymentId"
              :href="resource.deploymentHref"
              :destination="copy.deployments"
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
          :label="copy.domains"
          :empty="missing('domains') ? copy.notAvailable : copy.none"
          class="lg:col-span-2"
        >
          <div
            v-if="addressed"
            class="flex min-w-0"
          >
            <TableCellLink
              :label="resource.domain"
              :href="address"
            />
          </div>
        </SummaryFact>

        <SummaryFact
          :label="copy.status"
          :empty="missing('status') ? copy.notAvailable : copy.notDeployed"
          value-class=""
          class="lg:col-span-2"
        >
          <StatusIndicator
            v-if="deployed && !missing('status')"
            :severity="resource.statusSeverity"
            :label="resource.status"
          />
        </SummaryFact>

        <SummaryFact
          v-if="!createdKnown"
          key="modified"
          :label="copy.lastModified"
          :empty="copy.notAvailable"
          class="lg:col-span-2"
        >
          <SummaryModified
            v-if="resource.modifiedAt"
            :at="resource.modifiedAt"
            :by="resource.modifiedBy ?? ''"
            :labels="labels"
          />
        </SummaryFact>
        <SummaryFact
          v-else
          key="created"
          :label="copy.created"
          class="lg:col-span-2"
        >
          <SummaryCreated
            :by="resource.createdBy"
            :by-avatar="resource.createdByAvatar"
            :at="resource.createdAt"
          />
        </SummaryFact>

        <SummaryFact
          :label="copy.source"
          value-class="gap-(--spacing-sm)"
          class="lg:col-span-2"
        >
          <slot name="source" />
        </SummaryFact>

        <SummaryFact
          v-if="!missing('framework')"
          key="framework"
          :label="copy.framework"
          class="lg:col-span-2"
        >
          <i
            :class="resource.frameworkIcon"
            class="shrink-0 text-body-lg"
            aria-hidden="true"
          />
          <span class="min-w-0 text-body-sm text-(--text-default)">
            {{ resource.framework }}
          </span>
        </SummaryFact>
      </SummaryFacts>

      <SummaryStateBand
        docs="https://example.com/docs/cli"
        :labels="labels"
      >
        <slot />
      </SummaryStateBand>
    </template>
  </Card>
</template>
