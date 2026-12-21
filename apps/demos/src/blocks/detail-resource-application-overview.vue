<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'
  import { application as sampleApplication, applicationFacts } from './detail-resource.sample'
  import SummaryCreated from './detail-resource-summary-created.vue'
  import SummaryFact from './detail-resource-summary-fact.vue'
  import SummaryFacts from './detail-resource-summary-facts.vue'
  import SummarySubjectBand from './detail-resource-summary-subject-band.vue'

  /** The application the page shows. */
  export interface ApplicationOverviewApplication {
    /** The application name, the page heading. */
    name: string
    /** The host it answers on. */
    host: string
    /** The id of the deployment serving it in Production. */
    deployment: string
    /** The active version. */
    version: string
    /** The link of that deployment; left out, the deployment's console path. */
    deploymentHref?: string
  }

  export interface ApplicationOverviewProps {
    /** The application to show. Left out, the sample renders. */
    application?: ApplicationOverviewApplication
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ApplicationOverviewProps>(), {
    application: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'open-version': [event: MouseEvent]
    /** An item of the actions menu was picked, `copy-url` or `settings`. */
    'application-action': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const current = computed(() => props.application ?? sampleApplication)
  const facts = computed(() =>
    applicationFacts.map((fact) => (fact.code ? { ...fact, value: current.value.version } : fact))
  )

  const menu = computed(() => [
    [{ value: 'copy-url', label: copy.value.copyUrl, icon: 'az az-copy' }],
    [{ value: 'settings', label: copy.value.settings, icon: 'az az-settings' }]
  ])
</script>

<template>
  <section
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
  >
    <Card :padded="false">
      <template #default>
        <SummarySubjectBand
          icon="az az-box"
          :label="current.host"
          :href="`https://${current.host}`"
          :visit="`https://${current.host}`"
          :actions-label="copy.applicationActions"
          :menu="menu"
          :labels="labels"
          :show-menu-icons="false"
          @select="(event, value) => emit('application-action', event, value)"
        />

        <SummaryFacts>
          <SummaryFact
            :label="copy.deployment"
            class="lg:col-span-2"
          >
            <TableCellLink
              :label="current.deployment"
              :href="current.deploymentHref || `/deployments/${current.deployment}`"
              :destination="copy.deployments"
            />
            <Tag
              :label="copy.production"
              severity="neutral"
              size="small"
              class="shrink-0"
            />
          </SummaryFact>
          <SummaryFact
            :label="copy.status"
            value-class=""
            class="lg:col-span-2"
          >
            <StatusIndicator
              severity="success"
              :label="copy.ready"
            />
          </SummaryFact>
          <SummaryFact
            v-for="fact in facts"
            :key="fact.label"
            :label="fact.label"
            class="lg:col-span-2"
          >
            <SummaryCreated
              v-if="fact.createdAt"
              :by="fact.author ?? ''"
              :by-avatar="fact.authorAvatar"
              :at="fact.createdAt"
            />
            <span
              v-else
              class="truncate text-body-sm text-(--text-default) data-[code]:text-body-code-sm"
              :data-code="fact.code || null"
              >{{ fact.value }}</span
            >
          </SummaryFact>
        </SummaryFacts>

        <div
          class="flex flex-wrap items-center justify-between gap-(--spacing-sm) border-t border-(--border-muted) bg-(--bg-canvas) px-(--spacing-md) py-(--spacing-sm)"
        >
          <p class="m-0 text-body-sm text-(--text-muted)">
            {{ copy.openVersionHint }}
          </p>
          <Button
            :label="copy.openActiveVersion"
            variant="outline"
            size="small"
            @click="(event: MouseEvent) => emit('open-version', event)"
          />
        </div>
      </template>
    </Card>
  </section>
</template>
