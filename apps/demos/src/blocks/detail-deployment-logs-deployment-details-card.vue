<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import StatusIndicator, { type StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import Timestamp from '@aziontech/ui/timestamp'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import DeploymentSettingsBand, {
    type DeploymentSettingsField
  } from './detail-deployment-logs-deployment-settings-band.vue'

  /** A link to a record of the deployment, as its name and the in-app route that opens it. */
  export interface DeploymentTargetLink {
    /** The name shown. */
    label: string
    /** The in-app route that opens it. */
    to: string
  }

  /** Where the deployment went and what it was built from. */
  export interface DeploymentTarget {
    /** The address the deployment serves, without the scheme. */
    domain: string
    /** The service the deployment went to. */
    service: DeploymentTargetLink
    /** The resource the deployment built. */
    resource: DeploymentTargetLink
    /** The build preset of the project. */
    preset: string
    /** The bucket the assets were uploaded to, with the route that opens it. */
    bucket: DeploymentTargetLink
    /** The deployment settings the service follows, with the route to edit them. */
    settings: DeploymentTargetLink & {
      /** The settings it holds, in order. */
      fields: DeploymentSettingsField[]
      /** The other workloads that deploy with the same setting. */
      sharedWith?: string[]
    }
  }

  export interface DeploymentDetailsCardProps {
    /** The deployment serves traffic, so Visit opens its address. */
    live: boolean
    /** Who started the deployment. */
    author: string
    /** Their photo URL; empty shows the initials. */
    authorAvatar?: string
    /** When the deployment was created, as an ISO date; the card shows it as a relative time that opens the exact date and time. */
    createdOn: string
    /** The status of the deployment. */
    status: { severity: StatusIndicatorSeverity; label: string }
    /** How long the run took; left empty, it reads Not started. */
    duration: string
    /** The environment the deployment targets. */
    environment: string
    /** What started the deployment: its name, its icon and the command behind it. */
    trigger: { label: string; icon: string; command: string }
    /** The storage version the assets were uploaded under, with the route that opens the bucket at that version. */
    storageVersion: DeploymentTargetLink
    /** Where the deployment went and what it was built from. */
    target: DeploymentTarget
  }

  const props = withDefaults(defineProps<DeploymentDetailsCardProps>(), { authorAvatar: '' })

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const url = computed(() => `https://${props.target.domain}`)
</script>

<template>
  <Card :padded="false">
    <template #header>
      <p class="text-title-sm text-(--text-default)">Deployment details</p>

      <div class="flex shrink-0 items-center gap-(--spacing-xs)">
        <Tooltip :content="live ? url : 'Available once the deployment is live'">
          <Button
            label="Visit"
            variant="secondary"
            size="medium"
            icon="az az-external-link"
            v-bind="
              live
                ? { href: url, target: '_blank', 'aria-label': 'Visit (opens in a new tab)' }
                : { disabled: true, disabledReason: 'Available once the deployment is live' }
            "
          />
        </Tooltip>

        <DropdownMenu
          side="bottom"
          align="end"
          @select="(event, value) => emit('select', event, value)"
        >
          <DropdownMenu.Trigger>
            <Tooltip content="Deployment actions">
              <IconButton
                icon="az az-ellipsis"
                variant="outline"
                size="medium"
                aria-label="Deployment actions"
              />
            </Tooltip>
          </DropdownMenu.Trigger>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="logs"
              label="Logs"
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
              label="Requests"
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
              label="Redeploy"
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
      <div class="p-(--spacing-md)">
        <KeyValueList
          :columns="3"
          aria-label="Deployment details"
        >
          <KeyValueList.Item label="Created">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <Avatar
                :src="authorAvatar"
                :alt="author"
                :label="author"
                size="small"
                variant="square"
              />
              <span class="truncate">{{ author }}</span>
              <span class="shrink-0 text-(--text-muted)">
                <Timestamp
                  :value="createdOn"
                  format="relative"
                />
              </span>
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item label="Status">
            <StatusIndicator v-bind="status" />
          </KeyValueList.Item>
          <KeyValueList.Item label="Duration">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <i
                class="az az-clock shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <span
                class="truncate"
                :class="duration ? '' : 'text-(--text-muted)'"
                >{{ duration || 'Not started' }}</span
              >
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item label="Environment">
            <Tag
              severity="neutral"
              size="medium"
              :label="environment"
            />
          </KeyValueList.Item>
          <KeyValueList.Item label="Service">
            <TableCellLink
              :label="target.service.label"
              :to="target.service.to"
              destination="Services"
              icon="az az-server"
            />
          </KeyValueList.Item>
          <KeyValueList.Item label="Resource">
            <TableCellLink
              :label="target.resource.label"
              :to="target.resource.to"
              destination="Resources"
              icon="az az-box"
            />
          </KeyValueList.Item>
          <KeyValueList.Item label="Triggered by">
            <Tooltip :content="trigger.command">
              <Tag
                severity="neutral"
                size="medium"
                :icon="trigger.icon"
                :label="trigger.label"
              />
            </Tooltip>
          </KeyValueList.Item>
          <KeyValueList.Item label="Preset">
            <Tooltip content="build.preset in platform.config.js">
              <Tag
                severity="neutral"
                size="medium"
                icon="az az-wrench"
                :label="target.preset"
              />
            </Tooltip>
          </KeyValueList.Item>
          <KeyValueList.Item label="Storage">
            <span class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
              <TableCellLink
                :label="target.bucket.label"
                :to="target.bucket.to"
                destination="Object Storage"
                icon="az az-inbox"
              />
              <Tooltip :content="`Open ${target.bucket.label} at version ${storageVersion.label}`">
                <Tag
                  severity="neutral"
                  size="medium"
                  icon="az az-tag"
                  :label="storageVersion.label"
                  :href="storageVersion.to"
                  :aria-label="`Version ${storageVersion.label} of ${target.bucket.label}`"
                />
              </Tooltip>
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item label="Domains">
            <TableCellLink
              :label="target.domain"
              :href="url"
              icon="az az-globe"
              copyable
            />
          </KeyValueList.Item>
        </KeyValueList>
      </div>

      <DeploymentSettingsBand
        :name="target.settings.label"
        :to="target.settings.to"
        :fields="target.settings.fields"
        :shared-with="target.settings.sharedWith"
      />
    </template>
  </Card>
</template>
