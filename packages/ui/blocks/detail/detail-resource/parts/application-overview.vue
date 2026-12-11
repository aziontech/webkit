<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import Timestamp from '@aziontech/ui/timestamp'

  import { application as APP, applicationFacts as facts } from '../sample'
  import SummaryFact from './summary-fact.vue'
  import SummaryFacts from './summary-facts.vue'
  import SummarySubjectBand from './summary-subject-band.vue'

  const emit = defineEmits<{
    'open-version': [event: MouseEvent]
  }>()

  const menu = [
    [{ value: 'copy-url', label: 'Copy URL', icon: 'az az-copy' }],
    [{ value: 'settings', label: 'Settings', icon: 'az az-settings' }]
  ]
</script>

<template>
  <section
    class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap) pb-(--layout-section-gap)"
  >
    <Card :padded="false">
      <template #default>
        <SummarySubjectBand
          icon="az az-box"
          :label="APP.host"
          :href="`https://${APP.host}`"
          :visit="`https://${APP.host}`"
          actions-label="Application actions"
          :menu="menu"
          :show-menu-icons="false"
          :container="false"
        />

        <SummaryFacts>
          <SummaryFact
            label="Deployment"
            class="lg:col-span-2"
          >
            <TableCellLink
              :label="APP.deployment"
              :href="APP.deploymentHref"
              destination="Deployments"
            />
            <Tag
              label="Production"
              severity="neutral"
              size="small"
              class="shrink-0"
            />
          </SummaryFact>
          <SummaryFact
            label="Status"
            value-class=""
            class="lg:col-span-2"
          >
            <StatusIndicator
              severity="success"
              label="Ready"
            />
          </SummaryFact>
          <SummaryFact
            v-for="fact in facts"
            :key="fact.label"
            :label="fact.label"
          >
            <template v-if="fact.createdAt">
              <span
                data-testid="resource-detail__created"
                class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm"
              >
                <Avatar
                  :src="fact.authorAvatar"
                  :alt="fact.author"
                  :label="fact.author"
                  size="small"
                  variant="square"
                  class="shrink-0"
                />
                <span
                  dir="auto"
                  class="truncate text-(--text-default)"
                  >{{ fact.author }}</span
                >
                <span class="shrink-0 text-(--text-muted)">
                  <Timestamp
                    :value="fact.createdAt"
                    format="relative"
                  />
                </span>
              </span>
            </template>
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
            Settings, cache and rules live on a version. Open the active version to change them,
            then deploy it.
          </p>
          <Button
            label="Open active version"
            variant="outline"
            size="small"
            @click="(event: MouseEvent) => emit('open-version', event)"
          />
        </div>
      </template>
    </Card>
  </section>
</template>
