<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { eventsMenuItem, hintSegments, RESOURCE_COPY, type ResourceCopy } from '../resource-copy'
  import type { BuildApplication } from '../resource-types'
  import SummaryCreated from './summary-created.vue'
  import SummaryFact from './summary-fact.vue'
  import SummaryFacts from './summary-facts.vue'
  import SummaryStateBand from './summary-state-band.vue'
  import SummarySubjectBand from './summary-subject-band.vue'

  export interface ApplicationBuildOverviewProps {
    /** The application the summary card sums up. */
    application: BuildApplication
    /** The production branch, named in the facts and the state band. */
    branch: string
    /** Address of the Events page filtered to this application; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<ApplicationBuildOverviewProps>(), {
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Choose folder was pressed beside the CLI hint. */
    'choose-folder': [event: MouseEvent]
    /** An item of the actions menu was picked, `copy-url` or `settings`. */
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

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
          icon="az az-globe"
          :label="application.host"
          :href="`https://${application.host}`"
          :visit="`https://${application.host}`"
          :actions-label="copy.applicationActions"
          :menu="menu"
          :labels="labels"
          @select="(event, value) => emit('select', event, value)"
        />

        <SummaryFacts>
          <SummaryFact
            :label="copy.deployment"
            class="lg:col-span-2"
          >
            <TableCellLink
              :label="application.deployment"
              :href="application.deploymentHref"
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
            :label="copy.domains"
            value-class=""
            class="lg:col-span-2"
          >
            <span class="min-w-0 text-body-sm text-(--text-default)">{{ application.host }}</span>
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
            :label="copy.created"
            class="lg:col-span-2"
          >
            <SummaryCreated
              :by="application.createdBy"
              :by-avatar="application.createdByAvatar"
              :at="application.createdAt"
            />
          </SummaryFact>
          <SummaryFact
            :label="copy.source"
            value-class="gap-(--spacing-sm)"
            class="lg:col-span-2"
          >
            <span
              v-if="application.repository"
              class="flex min-w-0 items-center gap-(--spacing-xs)"
            >
              <i
                class="az az-github shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="min-w-0 text-body-sm text-(--text-default)">{{
                application.repository
              }}</span>
            </span>
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <i
                class="az az-git-branch shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="min-w-0 text-body-sm text-(--text-default)">{{ branch }}</span>
            </span>
          </SummaryFact>
          <SummaryFact
            :label="copy.framework"
            class="lg:col-span-2"
          >
            <i
              v-if="application.frameworkIcon"
              :class="[application.frameworkIcon, 'shrink-0 text-body-lg']"
              aria-hidden="true"
            />
            <span class="min-w-0 text-body-sm text-(--text-default)">{{
              application.framework
            }}</span>
          </SummaryFact>
        </SummaryFacts>

        <SummaryStateBand
          docs="https://example.com/docs/cli"
          :labels="labels"
        >
          <p
            class="min-w-0 flex-1 basis-(--container-2xs) text-pretty text-body-sm text-(--text-muted)"
          >
            <template
              v-for="(segment, index) in hintSegments(copy.buildHint)"
              :key="index"
            >
              <span
                v-if="segment.slot === 'drop'"
                class="hidden pointer-fine:inline"
                >{{ copy.buildHintDrop }}</span
              >
              <code
                v-else-if="segment.slot === 'command'"
                class="text-body-code-sm text-(--text-default)"
                >platform deploy</code
              >
              <code
                v-else-if="segment.slot === 'branch'"
                class="text-body-code-sm text-(--text-default)"
                >{{ branch }}</code
              >
              <template v-else>{{ segment.text }}</template>
            </template>
          </p>
          <template #actions>
            <Button
              class="w-full"
              :label="copy.chooseFolder"
              variant="outline"
              size="medium"
              icon="az az-folder"
              @click="(event: MouseEvent) => emit('choose-folder', event)"
            />
          </template>
        </SummaryStateBand>
      </template>
    </Card>
  </section>
</template>
