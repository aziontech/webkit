<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'

  import FirstDeployServiceCard from '../parts/first-deploy-service-card.vue'
  import SummaryFact from '../parts/summary-fact.vue'
  import SummaryFacts from '../parts/summary-facts.vue'
  import SummaryStateBand from '../parts/summary-state-band.vue'
  import SummarySubjectBand from '../parts/summary-subject-band.vue'
  import { type FirstDeployService, firstDeployServices, sampleNow } from '../sample'

  const emit = defineEmits<{
    /** Connect Git repository was pressed. */
    'connect-repository': [event: MouseEvent]
    /** Settings was picked in the resource actions menu. */
    'resource-action': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
    /** An item of a service actions menu was picked, `copy-url` or `settings`, with its service. */
    'service-action': [
      event: MouseEvent | KeyboardEvent,
      value: DropdownMenuItemValue,
      service: FirstDeployService
    ]
  }>()

  const menu = [[{ value: 'settings', label: 'Settings', icon: 'az az-settings' }]]
  const pending = [
    { label: 'Deployment', empty: 'None' },
    { label: 'Domains', empty: 'None' },
    { label: 'Status', empty: 'Not deployed' },
    { label: 'Created', empty: 'Not yet' }
  ]

  const eventsHref = (service: { id: string }) =>
    `/real-time-events?${new URLSearchParams({ service: service.id, period: '15m' })}`
</script>

<template>
  <ConfigProvider
    data-block="detail/detail-resource"
    :now="sampleNow"
    class="flex min-w-0 flex-col gap-(--spacing-lg)"
  >
    <Card :padded="false">
      <template #default>
        <SummarySubjectBand
          icon="az az-globe"
          actions-label="Resource actions"
          :menu="menu"
          @select="(event, value) => emit('resource-action', event, value)"
        >
          <template #subject>
            <span class="min-w-0 text-body-sm text-(--text-muted)">Not deployed yet</span>
          </template>
        </SummarySubjectBand>

        <SummaryFacts>
          <SummaryFact
            v-for="fact in pending"
            :key="fact.label"
            :label="fact.label"
            :empty="fact.empty"
            value-class=""
            class="lg:col-span-2"
          />

          <SummaryFact
            label="Source"
            value-class="flex-wrap gap-x-(--spacing-sm)"
            class="lg:col-span-2"
          >
            <Button
              variant="link"
              label="Connect Git repository"
              @click="(event: MouseEvent) => emit('connect-repository', event)"
            />
            <div class="flex min-w-0 items-center gap-(--spacing-2xs)">
              <i
                class="az az-cloud-upload shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="min-w-0 text-body-sm text-(--text-default)">Project upload</span>
            </div>
          </SummaryFact>

          <SummaryFact
            label="Framework"
            class="lg:col-span-2"
          >
            <i
              class="az-color az-nuxt shrink-0 text-body-lg"
              aria-hidden="true"
            />
            <span class="min-w-0 text-body-sm text-(--text-default)">Nuxt</span>
          </SummaryFact>
        </SummaryFacts>

        <SummaryStateBand docs="https://example.com/docs/cli">
          <p
            class="min-w-0 flex-1 basis-(--container-2xs) text-pretty text-body-sm text-(--text-muted)"
          >
            To deploy to Production,
            <span class="hidden pointer-fine:inline"
              >drop your project anywhere on this page,
            </span>
            connect Git, or run
            <code class="text-body-code-sm text-(--text-default)">platform deploy</code>
            via the CLI.
          </p>
        </SummaryStateBand>
      </template>
    </Card>

    <FirstDeployServiceCard
      v-for="service in firstDeployServices"
      :key="service.id"
      :service="service"
      :events-href="eventsHref(service)"
      @select="(event, value) => emit('service-action', event, value, service)"
    />
  </ConfigProvider>
</template>
