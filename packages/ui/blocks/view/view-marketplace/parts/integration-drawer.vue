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
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import type { MarketplaceIntegration } from '../view-marketplace.vue'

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
  }

  const props = defineProps<IntegrationDrawerProps>()

  const emit = defineEmits<{
    install: [event: Event, application: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const PERMISSIONS = [
    'Read the application’s rules',
    'Add a function instance to the application',
    'Add one rule that runs the function'
  ]

  const installed = computed(() => props.integration.installedOn)
  const running = computed(() => props.run.state === 'running')
  const available = computed(() =>
    props.applications.filter((app) => !installed.value.includes(app))
  )

  const stateTag = computed(() => {
    if (installed.value.length && !available.value.length)
      return { label: 'Installed everywhere', severity: 'success' as const }
    if (installed.value.length) return { label: 'Installed', severity: 'success' as const }
    return { label: 'Available', severity: 'neutral' as const }
  })

  const menuItems = computed(() =>
    props.applications.map((app) => ({
      value: app,
      label: app,
      icon: 'az az-app-window',
      disabled: installed.value.includes(app),
      disabledReason: installed.value.includes(app) ? 'Already installed' : ''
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
              class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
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
                  v-if="running"
                  severity="info"
                  :label="`Installing on ${run.application}`"
                  loading
                />
                <Tag
                  v-else
                  :label="stateTag.label"
                  :severity="stateTag.severity"
                  size="small"
                  :icon="installed.length ? 'az az-check' : ''"
                />
              </div>
              <span class="text-body-xs text-(--text-muted)"
                >by <bdi>{{ integration.vendor }}</bdi></span
              >
            </div>
          </div>

          <div class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs)">
            <Button
              v-if="installed.length"
              label="Configure"
              icon="az az-settings"
              :variant="available.length ? 'outline' : 'primary'"
              size="medium"
              :href="`/marketplace/${integration.id}/configure`"
            />
            <DropdownMenu
              v-if="available.length"
              :items="menuItems"
              :disabled="running"
              side="bottom"
              align="end"
              @select="onSelect"
            >
              <DropdownMenu.Trigger>
                <Button
                  :label="installed.length ? 'Install on another' : 'Install'"
                  :aria-label="
                    installed.length
                      ? `Install ${integration.name} on another application`
                      : `Install ${integration.name}`
                  "
                  icon="az az-chevron-down"
                  icon-position="trailing"
                  :variant="installed.length ? 'outline' : 'primary'"
                  size="medium"
                  :loading="running"
                  :loading-label="`Installing ${integration.name}`"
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
              :label="`${integration.name} is installed on ${run.application}. It runs from the next request.`"
            />
            <Alert
              v-else-if="run.state === 'failed'"
              key="failed"
              severity="danger"
              :title="`${integration.name} wasn't installed on ${run.application}`"
              :label="run.reason"
              action-label="Reinstall"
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
                Overview
              </h3>
              <p class="m-0 text-body-sm text-(--text-default)">
                Installing adds a function instance to the application you choose and one rule that
                runs it. Its settings can be changed at any time from Configure.
              </p>
            </section>

            <section
              class="flex flex-col gap-(--spacing-xs)"
              aria-labelledby="integration-permissions"
            >
              <h3
                id="integration-permissions"
                :class="HEADING_CLASS"
              >
                Permissions
              </h3>
              <ul class="m-0 flex list-none flex-col gap-(--spacing-sm) p-0">
                <li
                  v-for="permission in PERMISSIONS"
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
            aria-label="Integration details"
          >
            <KeyValueList>
              <KeyValueList.Item label="Status">
                <StatusIndicator
                  :severity="running ? 'info' : installed.length ? 'success' : 'neutral'"
                  :label="running ? 'Installing' : installed.length ? 'Installed' : 'Not installed'"
                  :loading="running"
                />
              </KeyValueList.Item>
              <KeyValueList.Item label="Installed on">{{
                installed.length ? installed.join(', ') : 'No application yet'
              }}</KeyValueList.Item>
              <KeyValueList.Item label="Publisher"
                ><bdi>{{ integration.vendor }}</bdi></KeyValueList.Item
              >
              <KeyValueList.Item label="Category">{{ integration.category }}</KeyValueList.Item>
              <KeyValueList.Item label="Context">{{ contextLabel }}</KeyValueList.Item>
              <KeyValueList.Item label="Version">{{ integration.version }}</KeyValueList.Item>
              <KeyValueList.Item label="Updated">{{ integration.updated }}</KeyValueList.Item>
              <KeyValueList.Item label="Documentation">
                <TableCellLink
                  :href="`https://example.com/docs/marketplace/${integration.id}`"
                  label="Read the docs"
                />
              </KeyValueList.Item>
            </KeyValueList>
          </aside>
        </div>
      </PanelBody>
    </DrawerContent>
  </Drawer>
</template>
