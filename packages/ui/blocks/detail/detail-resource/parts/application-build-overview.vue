<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import Timestamp from '@aziontech/ui/timestamp'

  import { buildApplication as APP } from '../sample'
  import SummaryFact from './summary-fact.vue'
  import SummaryFacts from './summary-facts.vue'
  import SummaryStateBand from './summary-state-band.vue'
  import SummarySubjectBand from './summary-subject-band.vue'

  export interface ApplicationBuildOverviewProps {
    /** The production branch, named in the facts and the state band. */
    branch: string
  }

  defineProps<ApplicationBuildOverviewProps>()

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
          icon="az az-globe"
          :label="APP.host"
          :href="`https://${APP.host}`"
          :visit="`https://${APP.host}`"
          actions-label="Application actions"
          :menu="menu"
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
            label="Domains"
            value-class=""
            class="lg:col-span-2"
          >
            <span class="truncate text-body-sm text-(--text-default)">{{ APP.host }}</span>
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
            label="Created"
            class="lg:col-span-2"
          >
            <span
              data-testid="resource-detail__created"
              class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm"
            >
              <Avatar
                :src="APP.createdByAvatar"
                :alt="APP.createdBy"
                :label="APP.createdBy"
                size="small"
                variant="square"
                class="shrink-0"
              />
              <span
                dir="auto"
                class="truncate text-(--text-default)"
                >{{ APP.createdBy }}</span
              >
              <span class="shrink-0 text-(--text-muted)">
                <Timestamp
                  :value="APP.createdAt"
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
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <i
                class="az az-github shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="truncate text-body-sm text-(--text-default)">{{ APP.repository }}</span>
            </span>
            <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
              <i
                class="az az-git-branch shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="truncate text-body-sm text-(--text-default)">{{ branch }}</span>
            </span>
          </SummaryFact>
          <SummaryFact
            label="Framework"
            class="lg:col-span-2"
          >
            <i
              class="az-color az-vue shrink-0 text-body-lg"
              aria-hidden="true"
            />
            <span class="truncate text-body-sm text-(--text-default)">Vue</span>
          </SummaryFact>
        </SummaryFacts>

        <SummaryStateBand docs="https://example.com/docs/cli">
          <p
            class="min-w-0 flex-1 basis-(--container-2xs) text-pretty text-body-sm text-(--text-muted)"
          >
            Every push to
            <code class="text-body-code-sm text-(--text-default)">{{ branch }}</code>
            deploys this application to Production. To ship from your machine,
            <span class="hidden pointer-fine:inline"
              >drop your project anywhere on this page or
            </span>
            run
            <code class="text-body-code-sm text-(--text-default)">platform deploy</code>
            via the CLI.
          </p>
        </SummaryStateBand>
      </template>
    </Card>
  </section>
</template>
