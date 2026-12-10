<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from '../resource-copy'
  import type { FirstDeployService } from '../sample'
  import SummaryFact from './summary-fact.vue'
  import SummaryFacts from './summary-facts.vue'
  import SummarySubjectBand from './summary-subject-band.vue'

  export interface FirstDeployServiceCardProps {
    /** The service the card sums up. */
    service: FirstDeployService
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<FirstDeployServiceCardProps>(), { labels: () => ({}) })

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
        :labels="labels"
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
          <span class="truncate text-body-sm tabular-nums text-(--text-default)">{{
            service.id
          }}</span>
          <CopyButton
            variant="outline"
            :value="service.id"
            :aria-label="copy.copyServiceId"
            class="shrink-0"
            size="small"
          />
        </SummaryFact>

        <SummaryFact :label="copy.created">
          <span class="truncate text-body-sm text-(--text-default)">
            {{ copy.byline(service.createdAt, service.createdBy) }}
          </span>
          <Avatar
            :alt="service.createdBy"
            :label="service.createdBy"
            size="small"
            variant="square"
            class="shrink-0"
          />
        </SummaryFact>
      </SummaryFacts>
    </template>
  </Card>
</template>
