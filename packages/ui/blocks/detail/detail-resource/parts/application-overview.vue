<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { eventsMenuItem, RESOURCE_COPY, type ResourceCopy } from '../resource-copy'
  import SummaryCreated from './summary-created.vue'
  import SummaryFact from './summary-fact.vue'
  import SummaryFacts from './summary-facts.vue'
  import SummarySubjectBand from './summary-subject-band.vue'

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
    /** The framework name; left out, the fact is hidden. */
    framework?: string
    /** The repository and branch it is built from; left out, the fact is hidden. */
    source?: string
    /** When it was created, as an ISO 8601 string; left out, the fact is hidden. */
    createdAt?: string
    /** Who created it. */
    createdBy?: string
    /** The creator's photo URL; empty shows the initials. */
    createdByAvatar?: string
  }

  export interface ApplicationOverviewProps {
    /** The application to show. */
    application: ApplicationOverviewApplication
    /** Address of the Events page filtered to this application; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ApplicationOverviewProps>(), {
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'open-version': [event: MouseEvent]
    /** An item of the actions menu was picked, `copy-url` or `settings`. */
    'application-action': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
  const facts = computed(() =>
    [
      { label: copy.value.activeVersion, value: props.application.version, code: true },
      { label: copy.value.framework, value: props.application.framework, code: false },
      { label: copy.value.source, value: props.application.source, code: false }
    ].filter((fact) => fact.value)
  )

  const menu = computed(() => [
    [{ value: 'copy-url', label: copy.value.copyUrl, icon: 'az az-copy' }],
    [
      { value: 'settings', label: copy.value.settings, icon: 'az az-settings' },
      ...eventsMenuItem(copy.value, props.eventsHref)
    ]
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
          :label="application.host"
          :href="`https://${application.host}`"
          :visit="`https://${application.host}`"
          :actions-label="copy.applicationActions"
          :menu="menu"
          :labels="labels"
          @select="(event, value) => emit('application-action', event, value)"
        />

        <SummaryFacts>
          <SummaryFact
            :label="copy.deployment"
            class="lg:col-span-2"
          >
            <TableCellLink
              :label="application.deployment"
              :href="application.deploymentHref || `/deployments/${application.deployment}`"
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
            <span
              class="min-w-0 text-body-sm text-(--text-default) data-[code]:text-body-code-sm"
              :data-code="fact.code || null"
              >{{ fact.value }}</span
            >
          </SummaryFact>
          <SummaryFact
            v-if="application.createdAt"
            :label="copy.created"
            class="lg:col-span-2"
          >
            <SummaryCreated
              :by="application.createdBy ?? ''"
              :by-avatar="application.createdByAvatar"
              :at="application.createdAt"
            />
          </SummaryFact>
        </SummaryFacts>

        <div
          class="flex flex-wrap items-center justify-between gap-(--spacing-sm) border-t border-(--border-muted) bg-(--bg-canvas) px-(--spacing-md) bar-lg"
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
