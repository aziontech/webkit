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

  import { DEPLOYMENT_LOGS_COPY, type DeploymentLogsCopy } from './detail-deployment-logs.deployment-logs-copy'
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
    /** The storage version the assets were uploaded under, with the route that opens the bucket at that version; left out, the bucket shows alone. */
    storageVersion?: DeploymentTargetLink
    /** Where the deployment went and what it was built from; left out, its facts, the settings band and the Visit link are left out. */
    target?: DeploymentTarget
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentLogsCopy>
  }

  const props = withDefaults(defineProps<DeploymentDetailsCardProps>(), {
    authorAvatar: '',
    storageVersion: undefined,
    target: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** An item of the deployment actions menu was picked: logs, requests or redeploy. */
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const copy = computed<DeploymentLogsCopy>(() => ({ ...DEPLOYMENT_LOGS_COPY, ...props.labels }))

  const url = computed(() => (props.target ? `https://${props.target.domain}` : ''))
  const visitable = computed(() => props.live && url.value !== '')
</script>

<template>
  <Card
    data-block="detail/detail-deployment-logs"
    :padded="false"
  >
    <template #header>
      <p class="text-title-sm text-(--text-default)">{{ copy.detailsTitle }}</p>

      <div class="flex shrink-0 items-center gap-(--spacing-xs)">
        <Tooltip :content="visitable ? url : copy.visitUnavailable">
          <Button
            :label="copy.visit"
            variant="secondary"
            size="medium"
            icon="az az-external-link"
            v-bind="
              visitable
                ? { href: url, target: '_blank', 'aria-label': copy.visitLabel }
                : { disabled: true, disabledReason: copy.visitUnavailable }
            "
          />
        </Tooltip>

        <DropdownMenu
          side="bottom"
          align="end"
          @select="(event, value) => emit('select', event, value)"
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
      <div class="p-(--spacing-md)">
        <KeyValueList
          :columns="3"
          :aria-label="copy.detailsTitle"
        >
          <KeyValueList.Item :label="copy.created">
            <span class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
              <Avatar
                :src="authorAvatar"
                :alt="author"
                :label="author"
                size="small"
                variant="square"
              />
              <span>{{ author }}</span>
              <span class="shrink-0 text-(--text-muted)">
                <Timestamp
                  :value="createdOn"
                  format="relative"
                />
              </span>
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.status">
            <StatusIndicator v-bind="status" />
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.duration">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <i
                class="az az-clock shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <span :class="duration ? '' : 'text-(--text-muted)'"
                ><bdi>{{ duration || copy.notStarted }}</bdi></span
              >
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.environment">
            <Tag
              severity="neutral"
              size="medium"
              :label="environment"
            />
          </KeyValueList.Item>
          <KeyValueList.Item
            v-if="target"
            :label="copy.service"
          >
            <TableCellLink
              :label="target.service.label"
              :to="target.service.to"
              :destination="copy.services"
              icon="az az-server"
            />
          </KeyValueList.Item>
          <KeyValueList.Item
            key="key-value-list.item-2"
            v-if="target"
            :label="copy.resource"
          >
            <TableCellLink
              :label="target.resource.label"
              :to="target.resource.to"
              :destination="copy.resources"
              icon="az az-box"
            />
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.triggeredBy">
            <Tooltip :content="trigger.command">
              <Tag
                severity="neutral"
                size="medium"
                :icon="trigger.icon"
                :label="trigger.label"
              />
            </Tooltip>
          </KeyValueList.Item>
          <KeyValueList.Item
            key="key-value-list.item-3"
            v-if="target"
            :label="copy.preset"
          >
            <Tooltip :content="copy.presetHint">
              <Tag
                severity="neutral"
                size="medium"
                icon="az az-wrench"
                :label="target.preset"
              />
            </Tooltip>
          </KeyValueList.Item>
          <KeyValueList.Item
            key="key-value-list.item-4"
            v-if="target"
            :label="copy.storage"
          >
            <span class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
              <TableCellLink
                :label="target.bucket.label"
                :to="target.bucket.to"
                :destination="copy.objectStorage"
                icon="az az-inbox"
              />
              <Tooltip
                v-if="storageVersion"
                :content="copy.openVersion(target.bucket.label, storageVersion.label)"
              >
                <Tag
                  severity="neutral"
                  size="medium"
                  icon="az az-tag"
                  :label="storageVersion.label"
                  :href="storageVersion.to"
                  :aria-label="copy.versionOf(storageVersion.label, target.bucket.label)"
                />
              </Tooltip>
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item
            key="key-value-list.item-5"
            v-if="target"
            :label="copy.domains"
          >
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
        v-if="target"
        :name="target.settings.label"
        :to="target.settings.to"
        :fields="target.settings.fields"
        :shared-with="target.settings.sharedWith"
        :labels="labels"
      />
    </template>
  </Card>
</template>
