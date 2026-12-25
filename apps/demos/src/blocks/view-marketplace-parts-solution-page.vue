<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import DataTableEmpty from '@aziontech/ui/data-table-empty'
  import Field from '@aziontech/ui/field'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import Tabs from '@aziontech/ui/tabs'
  import Tag from '@aziontech/ui/tag'
  import { computed, reactive, ref, watch } from 'vue'

  import { MARKETPLACE_COPY, type MarketplaceCopy } from './view-marketplace.marketplace-copy'
  import {
    sampleSolution,
    sampleSolutionApplications,
    sampleSolutionChangelog,
    sampleSolutionInstalls
  } from './view-marketplace.sample'

  /** An application that runs the integration, at the version it has. */
  export interface SolutionInstall {
    application: string
    version: string
  }

  /** The integration the page describes. */
  export interface SolutionIntegration {
    /** Stable slug, the last part of its documentation address. */
    id: string
    /** The page title. */
    name: string
    /** Who publishes it. */
    vendor: string
    /** Its category, as display text. */
    category: string
    /** Where it runs, as display text. */
    context: string
    /** The current version; an install on another one is outdated. */
    version: string
    /** When it changed last, as display text. */
    updated: string
    /** One sentence under the title. */
    description: string
    /** What installing it adds, on the Overview tab. */
    overview: string
    /** What it may read or add, one line each. */
    needs: string[]
  }

  const props = withDefaults(
    defineProps<{
      /** The integration. Left out, the Waiting Room sample renders with its Usage and Changelog tabs. */
      integration?: SolutionIntegration
      /** The applications that run the integration. Left out, the sample renders. */
      installs?: SolutionInstall[]
      /** The applications it can be installed on. Left out, the ones in `installs`, or the sample without `integration`. */
      applications?: string[]
      /** The application an install or update is running on; empty when none runs. */
      running?: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<MarketplaceCopy>
    }>(),
    {
      integration: undefined,
      installs: undefined,
      applications: undefined,
      running: '',
      labels: () => ({})
    }
  )

  const emit = defineEmits<{
    /** Install, or Update on an outdated row: run it, set `running`, then pass the new `installs`. */
    install: [application: string, updating: boolean]
  }>()

  const copy = computed<MarketplaceCopy>(() => ({ ...MARKETPLACE_COPY, ...props.labels }))

  const guided = computed(() => !props.integration)
  const integration = computed<SolutionIntegration>(
    () =>
      props.integration ?? {
        ...sampleSolution,
        overview: copy.value.solutionOverview,
        needs: [copy.value.needsCookie, copy.value.needsQueuePage]
      }
  )
  const changelog = sampleSolutionChangelog

  const installs = computed(
    () => props.installs ?? (props.integration ? [] : sampleSolutionInstalls)
  )
  const applications = computed(
    () =>
      props.applications ??
      (props.integration
        ? installs.value.map((item) => item.application)
        : sampleSolutionApplications)
  )
  const installedVersion = (app: string) =>
    installs.value.find((item) => item.application === app)?.version
  const outdated = (app: string) => {
    const version = installedVersion(app)
    return Boolean(version) && version !== integration.value.version
  }
  const options = computed(() =>
    applications.value.map((app) => ({
      value: app,
      installed: Boolean(installedVersion(app)),
      outdated: outdated(app)
    }))
  )

  const activeTab = ref('overview')
  const form = reactive({ application: '' })
  const showErrors = ref(false)
  const applicationInvalid = computed(() => showErrors.value && !form.application)
  const running = computed(() => props.running)

  const runOn = (app: string) => emit('install', app, outdated(app))

  watch(running, (now, before) => {
    if (!before || now) return
    form.application = ''
    showErrors.value = false
  })

  const submit = () => {
    showErrors.value = true
    if (!form.application || running.value) return
    runOn(form.application)
  }

  const columns = computed(() => [
    {
      accessorKey: 'application',
      header: copy.value.columnApplication,
      principal: true,
      hideable: false
    },
    { accessorKey: 'version', header: copy.value.columnVersion, minWidth: 100 },
    { id: 'state', header: copy.value.columnStatus, minWidth: 150 },
    { id: 'update', header: '', minWidth: 120, hideable: false }
  ])

  const HEADING_CLASS = 'm-0 text-title-sm text-(--text-default)'
  const TEXT_CLASS = 'm-0 text-body-sm text-(--text-default)'
  const CODE_CLASS = 'text-label-code-sm text-(--text-default)'
</script>

<template>
  <div
    data-block="view/view-marketplace"
    class="layout-boundary"
  >
    <div class="layout-column flex min-h-full flex-col">
      <PageHeader
        :title="integration.name"
        :description="integration.description"
      >
        <template #breadcrumbs>
          <nav :aria-label="copy.breadcrumb">
            <Link
              href="/marketplace"
              :label="copy.backToMarketplace"
              size="medium"
            />
          </nav>
        </template>
        <template #actions>
          <Button
            :label="copy.documentation"
            :aria-label="copy.documentationAriaLabel"
            icon="az az-book"
            variant="outline"
            size="medium"
            :href="`https://example.com/docs/marketplace/${integration.id}`"
            target="_blank"
          />
        </template>
      </PageHeader>

      <div
        class="layout-section-start grid min-w-0 grid-cols-1 gap-(--layout-section-gap) lg:grid-cols-[minmax(0,1fr)_var(--container-2xs)]"
      >
        <Tabs v-model="activeTab">
          <Tabs.List>
            <Tabs.Trigger
              value="overview"
              :label="copy.tabOverview"
            />
            <Tabs.Trigger
              v-if="guided"
              key="usage"
              value="usage"
              :label="copy.tabUsage"
            />
            <Tabs.Trigger
              v-if="guided"
              key="changelog"
              value="changelog"
              :label="copy.tabChangelog"
            />
            <Tabs.Trigger
              value="applications"
              :label="copy.tabApplications"
            />
          </Tabs.List>
          <div class="relative isolate w-full">
            <Tabs.Content value="overview">
              <div class="flex max-w-(--container-md) flex-col gap-(--spacing-md)">
                <p :class="TEXT_CLASS">{{ integration.overview }}</p>
                <section class="flex flex-col gap-(--spacing-xs)">
                  <h2 :class="HEADING_CLASS">{{ copy.whatItNeeds }}</h2>
                  <ul class="m-0 flex list-disc flex-col gap-(--spacing-2xs) ps-(--spacing-lg)">
                    <li
                      v-for="need in integration.needs"
                      :key="need"
                      :class="TEXT_CLASS"
                    >
                      {{ need }}
                    </li>
                  </ul>
                </section>
              </div>
            </Tabs.Content>
            <Tabs.Content
              v-if="guided"
              key="usage"
              value="usage"
            >
              <div class="flex max-w-(--container-md) flex-col gap-(--spacing-md)">
                <section class="flex flex-col gap-(--spacing-xs)">
                  <h2 :class="HEADING_CLASS">{{ copy.setCapacity }}</h2>
                  <p :class="TEXT_CLASS">
                    {{ copy.setCapacityBefore }}
                    <code :class="CODE_CLASS">capacity</code>
                    {{ copy.setCapacityAfter }}
                  </p>
                </section>
                <section class="flex flex-col gap-(--spacing-xs)">
                  <h2 :class="HEADING_CLASS">{{ copy.fasterTitle }}</h2>
                  <p :class="TEXT_CLASS">
                    {{ copy.fasterBefore }}
                    <code :class="CODE_CLASS">session_minutes</code>
                    {{ copy.fasterAfter }}
                  </p>
                </section>
                <section class="flex flex-col gap-(--spacing-xs)">
                  <h2 :class="HEADING_CLASS">{{ copy.testIt }}</h2>
                  <p :class="TEXT_CLASS">{{ copy.testItBody }}</p>
                </section>
              </div>
            </Tabs.Content>
            <Tabs.Content
              v-if="guided"
              key="changelog"
              value="changelog"
            >
              <ol
                class="m-0 flex list-none flex-col gap-(--layout-group-gap) p-0"
                :aria-label="copy.versionHistory"
              >
                <li
                  v-for="(entry, index) in changelog"
                  :key="entry.version"
                  class="flex flex-col gap-(--spacing-xs) border-b border-(--border-muted) pb-(--layout-group-gap) last:border-b-0"
                >
                  <div class="flex flex-wrap items-center gap-(--spacing-xs)">
                    <h2 :class="HEADING_CLASS">
                      {{ entry.version }}
                    </h2>
                    <Tag
                      v-if="index === 0"
                      :label="copy.latest"
                      severity="info"
                      size="small"
                    />
                    <span class="text-body-sm text-(--text-muted)">{{ entry.date }}</span>
                  </div>
                  <ul class="m-0 flex flex-col gap-(--spacing-2xs) ps-(--spacing-lg)">
                    <li
                      v-for="note in entry.notes"
                      :key="note"
                      class="text-body-sm text-(--text-default)"
                    >
                      {{ note }}
                    </li>
                  </ul>
                </li>
              </ol>
            </Tabs.Content>
            <Tabs.Content value="applications">
              <div>
                <Card :padded="false">
                  <template #default>
                    <DataTable
                      :data="installs"
                      :columns="columns"
                      row-key="application"
                      :bordered="false"
                      :aria-label="copy.runningApplications"
                    >
                      <template #empty>
                        <DataTableEmpty :empty-title="copy.noApplicationYet" />
                      </template>
                      <template #cell-state="{ row }">
                        <TableCellStatus
                          :label="outdated(row.application) ? copy.updateAvailable : copy.upToDate"
                          :severity="outdated(row.application) ? 'warning' : 'success'"
                        />
                      </template>
                      <template #header-update>
                        <span class="sr-only">{{ copy.update }}</span>
                      </template>
                      <template #cell-update="{ row }">
                        <Button
                          v-if="outdated(row.application)"
                          :label="copy.updateTo(integration.version)"
                          variant="outline"
                          size="small"
                          :loading="running === row.application"
                          :disabled="Boolean(running) && running !== row.application"
                          @click="runOn(row.application)"
                        />
                      </template>
                    </DataTable>
                  </template>
                </Card>
              </div>
            </Tabs.Content>
          </div>
        </Tabs>

        <aside
          class="flex min-w-0 flex-col gap-(--layout-group-gap)"
          :aria-label="copy.installAside"
        >
          <Card>
            <template #default>
              <form
                class="flex flex-col gap-(--spacing-md)"
                novalidate
                :aria-label="copy.installOrUpdate"
                @submit.prevent="submit"
              >
                <Field
                  required
                  :invalid="applicationInvalid"
                >
                  <Field.Label>{{ copy.application }}</Field.Label>
                  <Select
                    v-model="form.application"
                    size="medium"
                    :placeholder="copy.selectApplication"
                  >
                    <Select.Trigger class="w-full" />
                    <Select.Content>
                      <Select.Item
                        v-for="option in options"
                        :key="option.value"
                        :value="option.value"
                        :disabled="option.installed && !option.outdated"
                      >
                        {{ option.value }}
                        <template
                          v-if="option.installed"
                          #tag
                        >
                          <StatusIndicator
                            :label="option.outdated ? copy.updateAvailable : copy.statusInstalled"
                            :severity="option.outdated ? 'warning' : 'success'"
                          />
                        </template>
                      </Select.Item>
                    </Select.Content>
                  </Select>
                  <Field.Error v-if="applicationInvalid">
                    {{ copy.applicationRequired(integration.name) }}
                  </Field.Error>
                  <Field.Description v-else>
                    {{ copy.outdatedDescription }}
                  </Field.Description>
                </Field>
                <Button
                  type="submit"
                  :label="
                    form.application && outdated(form.application) ? copy.update : copy.install
                  "
                  variant="primary"
                  :loading="Boolean(running)"
                />
              </form>
            </template>
          </Card>
          <KeyValueList :aria-label="copy.detailsAriaLabel">
            <KeyValueList.Item :label="copy.detailPublisher"
              ><bdi>{{ integration.vendor }}</bdi></KeyValueList.Item
            >
            <KeyValueList.Item :label="copy.detailCategory">{{
              integration.category
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.detailContext">{{
              integration.context
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.detailLatestVersion">{{
              integration.version
            }}</KeyValueList.Item>
            <KeyValueList.Item :label="copy.detailUpdated">{{
              integration.updated
            }}</KeyValueList.Item>
          </KeyValueList>
        </aside>
      </div>
    </div>
  </div>
</template>
