<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import OverflowCount from '@aziontech/ui/overflow-count'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Timestamp from '@aziontech/ui/timestamp'
  import { toast } from '@aziontech/ui/toast'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import DeploymentSettingsBand from '../blocks/detail-deployment-logs-deployment-settings-band.vue'
  import SummarySubjectBand from '../blocks/resource-detail-summary-subject-band.vue'
  import { deploymentSettingsBand } from '../lib/workload-deployment'
  import { generatedDomain } from '../lib/workload-topology'
  import { type Workload, workloadDeploymentSetting } from '../lib/workloads'

  export interface WorkloadSummaryCardProps {
    /** The workload the card describes. */
    workload: Workload
    /** The environment the deployment settings describe. */
    environment: string
    /** A deployment of the workload is running. */
    deploying?: boolean
  }

  const props = withDefaults(defineProps<WorkloadSummaryCardProps>(), { deploying: false })

  const emit = defineEmits<{
    settings: [event: MouseEvent | KeyboardEvent]
  }>()

  const menu = [
    [{ value: 'copy-url', label: 'Copy URL', icon: 'az az-copy' }],
    [
      { value: 'manage-domains', label: 'Manage domains', icon: 'az az-globe' },
      { value: 'settings', label: 'Settings', icon: 'az az-settings' }
    ]
  ]

  const domain = computed(() => generatedDomain(props.workload))
  const live = computed(() => props.workload.status === 'Live')
  const setting = computed(() => workloadDeploymentSetting(props.workload.name, props.environment))

  const onSelect = async (event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    if (value !== 'copy-url') {
      emit('settings', event)
      return
    }
    await navigator.clipboard?.writeText(`https://${domain.value}`).catch(() => undefined)
    toast.success('URL copied.')
  }
</script>

<template>
  <Card :padded="false">
    <template #default>
      <SummarySubjectBand
        icon="az az-globe"
        :label="domain"
        :href="`https://${domain}`"
        :visit="`https://${domain}`"
        :visit-disabled-reason="live ? '' : 'This workload is not serving traffic.'"
        actions-label="Workload actions"
        :menu="menu"
        @select="onSelect"
      />

      <div class="border-t border-(--border-muted) p-(--spacing-md)">
        <KeyValueList
          :columns="4"
          aria-label="Workload details"
        >
          <KeyValueList.Item label="Custom domains">
            <template #info>
              <span class="-my-(--spacing-xs) inline-flex">
                <Tooltip content="Add a custom domain">
                  <IconButton
                    icon="az az-circle-plus"
                    variant="ghost"
                    size="small"
                    aria-label="Add a custom domain"
                    @click="(event: MouseEvent) => emit('settings', event)"
                  />
                </Tooltip>
              </span>
            </template>
            <span
              v-if="workload.domains.length"
              class="flex min-w-0 items-center gap-(--spacing-xs)"
            >
              <TableCellLink
                :label="workload.domains[0]"
                :href="`https://${workload.domains[0]}`"
              />
              <OverflowCount
                v-if="workload.domains.length > 1"
                :items="
                  workload.domains.slice(1).map((label) => ({ label, href: `https://${label}` }))
                "
                :noun="{ one: 'domain', other: 'domains' }"
              />
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item label="Status">
            <StatusIndicator
              v-if="deploying"
              key="status-deploying"
              severity="info"
              loading
              label="Deploying"
            />
            <StatusIndicator
              v-else
              key="status-current"
              :severity="live ? 'success' : 'neutral'"
              :label="live ? 'Live' : 'Inactive'"
            />
          </KeyValueList.Item>
          <KeyValueList.Item label="Workload ID">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <span class="truncate tabular-nums">{{ workload.id }}</span>
              <CopyButton
                variant="outline"
                size="small"
                class="shrink-0"
                :value="workload.id"
                aria-label="Copy workload ID"
              />
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item label="Created">
            <span class="flex min-w-0 items-center gap-(--spacing-xs)">
              <Avatar
                :alt="workload.owner"
                :label="workload.owner"
                size="small"
                variant="square"
                class="shrink-0"
              />
              <span class="truncate">{{ workload.owner }}</span>
              <span class="shrink-0 text-(--text-muted)">
                <Timestamp
                  :value="workload.createdAt"
                  format="relative"
                />
              </span>
            </span>
          </KeyValueList.Item>
        </KeyValueList>
      </div>

      <DeploymentSettingsBand v-bind="deploymentSettingsBand(setting, workload.name)" />
    </template>
  </Card>
</template>
