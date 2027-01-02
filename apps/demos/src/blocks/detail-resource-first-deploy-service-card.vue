<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CopyText from '@aziontech/ui/copy-text'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'
  import type { FirstDeployService } from './detail-resource.resource-types'
  import SummaryCreated from './detail-resource-summary-created.vue'
  import SummaryFact from './detail-resource-summary-fact.vue'
  import SummaryFacts from './detail-resource-summary-facts.vue'
  import SummarySubjectBand from './detail-resource-summary-subject-band.vue'

  export interface FirstDeployServiceCardProps {
    /** The service the card sums up. */
    service: FirstDeployService
    /** Address of the Events page filtered to this service; left out, View logs is hidden. */
    logsHref?: string
    /** Address of the Metrics page filtered to this service; left out, View metrics is hidden. */
    metricsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<FirstDeployServiceCardProps>(), {
    logsHref: undefined,
    metricsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** An item of the actions menu was picked, `copy-url`, `settings`, `logs` or `metrics`. */
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const address = computed(() => `https://${props.service.domain}`)
  const statusLabel = computed(() => {
    if (props.service.deployStep) return copy.value.deployingStep(props.service.deployStep)
    return props.service.live ? copy.value.live : copy.value.inactive
  })
  const visitDisabledReason = computed(() => {
    if (props.service.deployStep) return copy.value.visitAfterFirstDeploy
    return props.service.live ? '' : copy.value.visitAfterActive
  })
  const statusSeverity = computed(() => {
    if (props.service.deployStep) return 'info'
    return props.service.live ? 'success' : 'neutral'
  })

  const menu = computed(() => [
    [{ value: 'copy-url', label: copy.value.copyUrl, icon: 'az az-copy' }],
    [{ value: 'settings', label: copy.value.settings, icon: 'az az-settings' }]
  ])
</script>

<template>
  <Card :padded="false">
    <template #default>
      <SummarySubjectBand
        icon="az az-globe"
        :label="service.domain"
        :href="address"
        :visit="address"
        :visit-disabled-reason="visitDisabledReason"
        :actions-label="copy.serviceActions"
        :menu="menu"
        :logs-href="logsHref"
        :metrics-href="metricsHref"
        :labels="labels"
        @select="(event, value) => emit('select', event, value)"
      />

      <SummaryFacts columns="sm:grid-cols-4">
        <SummaryFact
          :label="copy.customDomains"
          value-class=""
          :empty="copy.none"
        />

        <SummaryFact
          :label="copy.status"
          value-class=""
        >
          <StatusIndicator
            :severity="statusSeverity"
            :loading="Boolean(service.deployStep)"
            :label="statusLabel"
          />
        </SummaryFact>

        <SummaryFact :label="copy.serviceId">
          <span class="flex min-w-0 text-body-sm tabular-nums text-(--text-default)">
            <CopyText
              :value="service.id"
              :aria-label="copy.copyServiceId"
              size="small"
              :bordered="false"
            />
          </span>
        </SummaryFact>

        <SummaryFact :label="copy.created">
          <SummaryCreated
            :by="service.createdBy"
            :by-avatar="service.createdByAvatar"
            :at="service.createdAt"
          />
        </SummaryFact>
      </SummaryFacts>
    </template>
  </Card>
</template>
