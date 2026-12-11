<script setup lang="ts">
  import Accordion from '@aziontech/ui/accordion'
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import StatusIndicator, { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { DEPLOYMENT_LOGS_COPY, type DeploymentLogsCopy } from './detail-deployment-logs.deployment-logs-copy'
  import { sampleDeploymentLinks } from './detail-deployment-logs.sample'

  /** A named link to another console page. */
  export interface DeploymentDetailsLink {
    /** The name the link shows. */
    label: string
    /** Where the link goes. */
    href: string
  }

  export interface DeploymentDetailsCardProps {
    /** The deployment serves traffic, so Visit opens its address. */
    live: boolean
    /** Who started the deployment. */
    author: string
    /** The full date and time the deployment was created at. */
    createdAt: string
    /** When the deployment was created, as an ISO date; the card shows it as a relative time. */
    createdOn: string
    /** The status of the deployment. */
    status: { severity: StatusIndicatorSeverity; label: string }
    /** How long the run took; left empty, it reads Not started. */
    duration: string
    /** The environment the deployment targets. */
    environment: string
    /** What started the deployment: its name, its icon and the command behind it. */
    trigger: { label: string; icon: string; command: string }
    /** The storage prefix the assets were uploaded under. */
    storagePrefix: string
    /** The service the deployment serves, linked to its page. */
    service?: DeploymentDetailsLink
    /** The resource the deployment was built from, linked to its page. */
    resource?: DeploymentDetailsLink
    /** Where the Deployment Settings band links, the build and deployment settings page. */
    settingsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentLogsCopy>
  }

  const props = withDefaults(defineProps<DeploymentDetailsCardProps>(), {
    service: () => sampleDeploymentLinks.service,
    resource: () => sampleDeploymentLinks.resource,
    settingsHref: sampleDeploymentLinks.settingsHref,
    labels: () => ({})
  })

  const copy = computed<DeploymentLogsCopy>(() => ({ ...DEPLOYMENT_LOGS_COPY, ...props.labels }))

  const { formatRelativeTime } = useLocale()
  const createdAgo = computed(() => formatRelativeTime(new Date(props.createdOn)))

  const DOMAIN = 'web-app-mh2saq.example.com'
  const URL = `https://${DOMAIN}`

  const STORAGE_BUCKET = 'web-app-assets'
  const PRESET = 'vue'

  const settings = computed(() => [
    { label: copy.value.bindingPolicy, value: copy.value.bindingStrict },
    { label: copy.value.deploymentPolicy, value: copy.value.deploymentSingle },
    { label: copy.value.canary, value: '' },
    { label: copy.value.skewProtection, value: '' }
  ])

  const DEPLOYMENT_SETTINGS_SUMMARY_CLASS =
    'flex flex-wrap items-center gap-x-(--spacing-sm) gap-y-(--spacing-2xs) px-(--spacing-md) pb-(--spacing-md) ' +
    '@lg/band:pointer-events-none @lg/band:absolute @lg/band:inset-y-0 @lg/band:end-0 @lg/band:max-w-[calc(100%-12rem)] @lg/band:justify-end @lg/band:px-0 @lg/band:pe-(--spacing-md) ' +
    '@lg/band:pb-0'
</script>

<template>
  <Card :padded="false">
    <template #header>
      <p class="text-title-sm text-(--text-default)">{{ copy.detailsTitle }}</p>

      <div class="flex shrink-0 items-center gap-(--spacing-xs)">
        <Tooltip :content="live ? URL : copy.visitUnavailable">
          <Button
            :label="copy.visit"
            variant="secondary"
            size="medium"
            icon="az az-external-link"
            v-bind="
              live
                ? { href: URL, target: '_blank', 'aria-label': copy.visitLabel }
                : { disabled: true, disabledReason: copy.visitUnavailable }
            "
          />
        </Tooltip>

        <DropdownMenu
          side="bottom"
          align="end"
        >
          <DropdownMenu.Trigger>
            <Tooltip :content="copy.deploymentActions">
              <IconButton
                icon="az az-ellipsis"
                variant="outline"
                size="medium"
                :aria-label="copy.deploymentActions"
              />
            </Tooltip>
          </DropdownMenu.Trigger>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="logs"
              :label="copy.logs"
            >
              <template #leading>
                <i
                  class="az az-align-left"
                  aria-hidden="true"
                />
              </template>
            </DropdownMenu.Item>
            <DropdownMenu.Item
              value="requests"
              :label="copy.requests"
            >
              <template #leading>
                <i
                  class="az az-arrow-right-left"
                  aria-hidden="true"
                />
              </template>
            </DropdownMenu.Item>
          </DropdownMenu.Group>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="redeploy"
              :label="copy.redeploy"
            >
              <template #leading>
                <i
                  class="az az-refresh"
                  aria-hidden="true"
                />
              </template>
            </DropdownMenu.Item>
          </DropdownMenu.Group>
        </DropdownMenu>
      </div>
    </template>

    <template #default>
      <div
        class="grid grid-cols-1 gap-(--spacing-lg) p-(--spacing-md) sm:grid-cols-2 lg:grid-cols-3"
      >
        <div class="flex flex-col gap-(--spacing-2xs)">
          <span class="text-label-sm text-(--text-muted)">{{ copy.created }}</span>
          <div class="flex min-w-0 items-center gap-(--spacing-xs)">
            <Tooltip :content="`${author} · ${createdAt}`">
              <Avatar
                :alt="author"
                :label="author"
                size="small"
                variant="square"
              />
            </Tooltip>
            <span class="truncate text-body-sm text-(--text-default)">{{ author }}</span>
            <span class="shrink-0 text-body-sm text-(--text-muted)">{{ createdAgo }}</span>
          </div>
        </div>
        <div class="flex flex-col gap-(--spacing-2xs)">
          <span class="text-label-sm text-(--text-muted)">{{ copy.status }}</span>
          <div class="flex min-w-0 items-center gap-(--spacing-xs)">
            <StatusIndicator v-bind="status" />
          </div>
        </div>
        <div class="flex flex-col gap-(--spacing-2xs)">
          <span class="text-label-sm text-(--text-muted)">{{ copy.duration }}</span>
          <div class="flex min-w-0 items-center gap-(--spacing-xs)">
            <i
              class="az az-clock shrink-0 text-(--text-muted)"
              aria-hidden="true"
            />
            <span
              v-if="duration"
              class="truncate text-body-sm text-(--text-default)"
              >{{ duration }}</span
            >
            <span
              v-else
              class="truncate text-body-sm text-(--text-muted)"
            >
              {{ copy.notStarted }}
            </span>
          </div>
        </div>
        <div class="flex flex-col gap-(--spacing-2xs)">
          <span class="text-label-sm text-(--text-muted)">{{ copy.environment }}</span>
          <div class="flex min-w-0 items-center">
            <Tag
              severity="neutral"
              size="medium"
              :label="environment"
            />
          </div>
        </div>
        <div class="flex flex-col gap-(--spacing-2xs)">
          <span class="text-label-sm text-(--text-muted)">{{ copy.service }}</span>
          <TableCellLink
            :label="service.label"
            :href="service.href"
            :destination="copy.services"
          />
        </div>
        <div class="flex flex-col gap-(--spacing-2xs)">
          <span class="text-label-sm text-(--text-muted)">{{ copy.resource }}</span>
          <TableCellLink
            :label="resource.label"
            :href="resource.href"
            :destination="copy.resources"
          />
        </div>
        <div class="flex flex-col gap-(--spacing-2xs)">
          <span class="text-label-sm text-(--text-muted)">{{ copy.triggeredBy }}</span>
          <div class="flex min-w-0 items-center">
            <Tooltip :content="trigger.command">
              <Tag
                severity="neutral"
                size="medium"
                :icon="trigger.icon"
                :label="trigger.label"
              />
            </Tooltip>
          </div>
        </div>
        <div class="flex flex-col gap-(--spacing-2xs)">
          <span class="text-label-sm text-(--text-muted)">{{ copy.preset }}</span>
          <div class="flex min-w-0 items-center">
            <Tooltip :content="copy.presetHint">
              <Tag
                severity="neutral"
                size="medium"
                icon="az az-wrench"
                :label="PRESET"
              />
            </Tooltip>
          </div>
        </div>
        <div class="flex flex-col gap-(--spacing-2xs) sm:col-span-2 lg:col-span-3">
          <span class="text-label-sm text-(--text-muted)">{{ copy.storage }}</span>
          <div
            class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs) text-body-sm text-(--text-default)"
          >
            <i
              class="az az-inbox shrink-0 text-(--text-muted)"
              aria-hidden="true"
            />
            <span class="truncate">{{ STORAGE_BUCKET }}</span>
            <span
              class="text-body-xs text-(--text-muted)"
              aria-hidden="true"
              >·</span
            >
            <span class="text-label-code-sm text-(--text-muted)">{{ storagePrefix }}</span>
          </div>
        </div>
        <div class="flex flex-col gap-(--spacing-2xs) sm:col-span-2 lg:col-span-3">
          <span class="text-label-sm text-(--text-muted)">{{ copy.domains }}</span>
          <div class="flex w-fit min-w-0 max-w-full items-center gap-(--spacing-xs)">
            <i
              class="az az-globe shrink-0 text-body-lg text-(--text-muted)"
              aria-hidden="true"
            />
            <TableCellLink
              :label="DOMAIN"
              :href="URL"
            />
            <CopyButton
              variant="outline"
              :value="DOMAIN"
              :aria-label="copy.copyDomain"
              class="shrink-0"
              size="small"
            />
          </div>
        </div>
      </div>

      <div
        class="@container/band flex min-h-(--size-12) flex-wrap items-center gap-x-(--spacing-md) gap-y-(--spacing-xs) border-t border-(--border-muted) bg-(--bg-canvas)"
      >
        <Accordion
          type="single"
          icon-position="leading"
          collapsible
        >
          <Accordion.Item value="deployment-settings">
            <div class="relative">
              <Accordion.Trigger :heading-level="3">
                <span class="flex min-h-12 items-center">
                  <span class="text-label-md text-(--text-default)">{{
                    copy.deploymentSettings
                  }}</span>
                </span>
              </Accordion.Trigger>

              <div :class="DEPLOYMENT_SETTINGS_SUMMARY_CLASS">
                <div class="pointer-events-auto">
                  <TableCellLink
                    :label="copy.settingsDefault"
                    :href="settingsHref"
                    :destination="copy.settingsDestination"
                  />
                </div>
              </div>
            </div>

            <Accordion.Content>
              <div class="grid grid-cols-1 gap-(--spacing-lg) sm:grid-cols-2 lg:grid-cols-4">
                <div
                  v-for="setting in settings"
                  :key="setting.label"
                  class="flex min-w-0 flex-col gap-(--spacing-2xs)"
                >
                  <span class="text-label-sm text-(--text-muted)">{{ setting.label }}</span>
                  <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
                    <template v-if="setting.value">
                      <span class="truncate text-body-sm text-(--text-default)">{{
                        setting.value
                      }}</span>
                    </template>
                    <template v-else>
                      <svg
                        class="h-(--size-4) w-(--size-4) shrink-0 text-(--text-muted)"
                        viewBox="0 0 16 16"
                        fill="currentColor"
                        fill-rule="evenodd"
                        aria-hidden="true"
                      >
                        <path
                          d="M8 0a8 8 0 100 16A8 8 0 008 0z M4.25 8a.75.75 0 01.75-.75h6a.75.75 0 010 1.5H5A.75.75 0 014.25 8z"
                        />
                      </svg>
                      <span class="truncate text-body-sm text-(--text-muted)">{{
                        copy.disabled
                      }}</span>
                    </template>
                  </span>
                </div>
              </div>
            </Accordion.Content>
          </Accordion.Item>
        </Accordion>
      </div>
    </template>
  </Card>
</template>
