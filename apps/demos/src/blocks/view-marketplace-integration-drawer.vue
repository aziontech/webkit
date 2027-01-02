<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelHeader from '@aziontech/ui/panel-header'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import { computed } from 'vue'

  import { MARKETPLACE_COPY, type MarketplaceCopy } from './view-marketplace.marketplace-copy'
  import type { MarketplaceIntegration } from './view-marketplace.vue'

  /** Where the last install run stands. */
  export type IntegrationRunState = 'idle' | 'running' | 'succeeded' | 'failed'

  export interface IntegrationRun {
    /** Id of the integration the run installs. */
    key: string
    /** Where the run stands. */
    state: IntegrationRunState
    /** The application of the run. */
    application: string
    /** Why the run failed. */
    reason: string
  }

  export interface IntegrationDrawerProps {
    /** The integration the drawer shows. */
    integration: MarketplaceIntegration
    /** Display text of where it runs. */
    contextLabel: string
    /** Every application the account can install on. */
    applications: string[]
    /** The last install run of this integration; idle when none ran. */
    run: IntegrationRun
    /** Another integration is installing, so Install is disabled with that reason. */
    blocked?: boolean
    /** The integration's own page; empty, View details is not shown. */
    detailsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<MarketplaceCopy>
  }

  const props = withDefaults(defineProps<IntegrationDrawerProps>(), {
    blocked: false,
    detailsHref: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    install: [event: Event, application: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<MarketplaceCopy>(() => ({ ...MARKETPLACE_COPY, ...props.labels }))
  const permissions = computed(() => [
    copy.value.permissionReadRules,
    copy.value.permissionAddInstance,
    copy.value.permissionAddRule
  ])

  const installed = computed(() => props.integration.installedOn)
  const running = computed(() => props.run.state === 'running')
  const available = computed(() =>
    props.applications.filter((app) => !installed.value.includes(app))
  )

  const stateTag = computed(() => {
    if (installed.value.length && !available.value.length)
      return { label: copy.value.statusInstalledEverywhere, severity: 'success' as const }
    if (installed.value.length)
      return { label: copy.value.statusInstalled, severity: 'success' as const }
    return { label: copy.value.statusAvailable, severity: 'neutral' as const }
  })

  const menuItems = computed(() =>
    props.applications.map((app) => ({
      value: app,
      label: app,
      icon: 'az az-app-window',
      disabled: installed.value.includes(app),
      disabledReason: installed.value.includes(app) ? copy.value.alreadyInstalled : ''
    }))
  )

  const onSelect = (event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) =>
    emit('install', event, String(value))

  const onReinstall = (event: MouseEvent) => emit('install', event, props.run.application)

  const HEADING_CLASS = 'm-0 text-title-sm text-(--text-default)'
</script>

<template>
  <Drawer
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-(--spacing-sm)">
          <div class="flex min-w-0 items-center gap-(--spacing-sm)">
            <span
              class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
            >
              <i
                :class="integration.logo"
                class="text-body-lg leading-none text-(--text-default)"
                aria-hidden="true"
              />
            </span>
            <div
              class="flex min-w-0 flex-col gap-(--spacing-2xs) outline-none"
              tabindex="-1"
              data-autofocus
            >
              <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
                <DrawerTitle>{{ integration.name }}</DrawerTitle>
                <StatusIndicator
                  key="status-indicator-1"
                  v-if="running"
                  severity="info"
                  :label="copy.installingOn(run.application)"
                  loading
                />
                <StatusIndicator
                  key="status-indicator-2"
                  v-else
                  :label="stateTag.label"
                  :severity="stateTag.severity"
                />
              </div>
              <span class="text-body-xs text-(--text-muted)"
                >{{ copy.byVendor }} <bdi>{{ integration.vendor }}</bdi></span
              >
            </div>
          </div>

          <div class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs)">
            <Button
              v-if="detailsHref"
              :label="copy.viewDetails"
              :aria-label="copy.viewDetailsAriaLabel(integration.name)"
              variant="ghost"
              size="medium"
              :href="detailsHref"
            />
            <Button
              key="configure"
              v-if="installed.length && integration.configurable !== false"
              :label="copy.configure"
              icon="az az-settings"
              :variant="available.length ? 'outline' : 'primary'"
              size="medium"
              :href="`/marketplace/${integration.id}/configure`"
            />
            <DropdownMenu
              v-if="available.length"
              :items="menuItems"
              :disabled="running || blocked"
              side="bottom"
              align="end"
              @select="onSelect"
            >
              <DropdownMenu.Trigger>
                <Button
                  :label="installed.length ? copy.installOnAnother : copy.install"
                  :aria-label="
                    installed.length
                      ? copy.installOnAnotherAriaLabel(integration.name)
                      : copy.installAriaLabel(integration.name)
                  "
                  icon="az az-chevron-down"
                  icon-position="trailing"
                  :variant="installed.length ? 'outline' : 'primary'"
                  size="medium"
                  :disabled="blocked"
                  :disabled-reason="copy.anotherInstallRunning"
                  :loading="running"
                  :loading-label="copy.installingAriaLabel(integration.name)"
                />
              </DropdownMenu.Trigger>
            </DropdownMenu>
          </div>
        </div>
      </PanelHeader>

      <PanelBody>
        <div
          class="grid min-w-0 grid-cols-1 gap-(--layout-section-gap) @md/panel:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @md/panel:items-start"
        >
          <div
            class="flex min-w-0 flex-col gap-(--layout-section-gap)"
            data-testid="integration-drawer__content"
          >
            <Alert
              v-if="run.state === 'succeeded'"
              key="installed"
              severity="success"
              :label="copy.installedAlert(integration.name, run.application)"
            />
            <Alert
              v-else-if="run.state === 'failed'"
              key="failed"
              severity="danger"
              :title="copy.failedAlertTitle(integration.name, run.application)"
              :label="run.reason"
              :action-label="copy.reinstall"
              @action="onReinstall"
            />

            <p class="m-0 text-body-sm text-(--text-muted)">{{ integration.description }}</p>

            <section
              class="flex flex-col gap-(--spacing-xs)"
              aria-labelledby="integration-overview"
            >
              <h3
                id="integration-overview"
                :class="HEADING_CLASS"
              >
                {{ copy.overview }}
              </h3>
              <p class="m-0 text-body-sm text-(--text-default)">{{ copy.overviewBody }}</p>
            </section>

            <section
              class="flex flex-col gap-(--spacing-xs)"
              aria-labelledby="integration-permissions"
            >
              <h3
                id="integration-permissions"
                :class="HEADING_CLASS"
              >
                {{ copy.permissions }}
              </h3>
              <ul class="m-0 flex list-none flex-col gap-(--spacing-sm) p-0">
                <li
                  v-for="permission in permissions"
                  :key="permission"
                  class="flex items-center gap-(--spacing-sm) text-body-sm text-(--text-muted)"
                >
                  <i
                    class="az az-check shrink-0 text-(--success-mark)"
                    aria-hidden="true"
                  />
                  {{ permission }}
                </li>
              </ul>
            </section>
          </div>

          <aside
            class="min-w-0 @md/panel:sticky @md/panel:top-0"
            :aria-label="copy.detailsAriaLabel"
          >
            <KeyValueList>
              <KeyValueList.Item :label="copy.detailStatus">
                <StatusIndicator
                  :severity="running ? 'info' : installed.length ? 'success' : 'neutral'"
                  :label="
                    running
                      ? copy.statusInstalling
                      : installed.length
                        ? copy.statusInstalled
                        : copy.statusNotInstalled
                  "
                  :loading="running"
                />
              </KeyValueList.Item>
              <KeyValueList.Item :label="copy.detailInstalledOn">{{
                installed.length ? installed.join(', ') : copy.noApplicationYet
              }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.detailPublisher"
                ><bdi>{{ integration.vendor }}</bdi></KeyValueList.Item
              >
              <KeyValueList.Item :label="copy.detailCategory">{{
                integration.category
              }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.detailContext">{{ contextLabel }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.detailVersion">{{
                integration.version
              }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.detailUpdated">{{
                integration.updated
              }}</KeyValueList.Item>
              <KeyValueList.Item :label="copy.documentation">
                <TableCellLink
                  :href="`https://example.com/docs/marketplace/${integration.id}`"
                  :label="copy.readTheDocs"
                />
              </KeyValueList.Item>
            </KeyValueList>
          </aside>
        </div>
      </PanelBody>
    </DrawerContent>
  </Drawer>
</template>
