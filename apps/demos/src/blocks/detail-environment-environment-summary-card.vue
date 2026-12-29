<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CopyText from '@aziontech/ui/copy-text'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Skeleton from '@aziontech/ui/skeleton'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { ENVIRONMENT_COPY, type EnvironmentCopy } from './detail-environment.environment-copy'
  import type { DetailEnvironmentRecord } from './detail-environment.vue'

  export interface EnvironmentSummaryCardProps {
    /** The environment; null while it loads. */
    environment: DetailEnvironmentRecord | null
    /** The version the environment serves now; empty when nothing serves it. */
    servingVersion?: string
    /** The version a running deployment builds; empty when none runs. */
    deployingVersion?: string
    /** Replaces any string of the copy catalog, key by key. */
    labels?: Partial<EnvironmentCopy>
  }

  const props = withDefaults(defineProps<EnvironmentSummaryCardProps>(), {
    servingVersion: '',
    deployingVersion: '',
    labels: () => ({})
  })

  const { formatRelativeTime, formatList, formatNumber } = useLocale()
  const copy = computed<EnvironmentCopy>(() => ({ ...ENVIRONMENT_COPY, ...props.labels }))
  const created = computed(() =>
    props.environment
      ? copy.value.createdBy(
          formatRelativeTime(props.environment.createdAt),
          props.environment.createdBy
        )
      : ''
  )
  const ranges = computed(() => props.environment?.ipAllowlist ?? [])
  const rangeCount = computed(() => {
    const count = ranges.value.length
    return copy.value.allowlistCount(count, formatNumber(count))
  })
</script>

<template>
  <Card
    data-block="detail/detail-environment"
    :padded="false"
  >
    <template #default>
      <div
        class="flex flex-wrap items-start gap-x-(--spacing-md) gap-y-(--spacing-xs) border-b border-(--border-default) p-(--spacing-md)"
      >
        <div class="flex min-w-0 flex-1 basis-(--container-2xs) flex-col gap-(--spacing-2xs)">
          <Skeleton
            v-if="!environment"
            width="10rem"
            height="1.25rem"
          />
          <template v-else>
            <p class="truncate text-label-lg text-(--text-default)">{{ environment.name }}</p>
            <p
              v-if="environment.description"
              class="text-body-sm text-(--text-muted)"
            >
              {{ environment.description }}
            </p>
          </template>
        </div>
        <div
          v-if="environment"
          class="flex flex-wrap items-center gap-x-(--spacing-sm) gap-y-(--spacing-2xs)"
        >
          <StatusIndicator
            :severity="servingVersion ? 'success' : 'neutral'"
            :label="servingVersion ? copy.serving(servingVersion) : copy.noDeployment"
          />
          <StatusIndicator
            v-if="deployingVersion"
            severity="info"
            loading
            :label="copy.deploying(deployingVersion)"
          />
        </div>
      </div>
      <div class="p-(--spacing-md)">
        <KeyValueList
          :columns="3"
          :loading="!environment"
          :aria-label="copy.details"
        >
          <KeyValueList.Item :label="copy.service">
            <TableCellLink
              :label="environment?.service.name ?? ''"
              :to="`/services/${environment?.service.id ?? ''}`"
              :destination="copy.services"
              icon="az az-server"
            />
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.deploymentPolicy">
            <span class="flex flex-col">
              <span>{{ environment ? copy.policy[environment.deploymentPolicy].label : '' }}</span>
              <span class="text-body-sm text-(--text-muted)">{{
                environment ? copy.policy[environment.deploymentPolicy].meaning : ''
              }}</span>
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.robotsPolicy">
            <span class="flex flex-col">
              <span>{{ environment ? copy.robots[environment.robotsPolicy].label : '' }}</span>
              <span class="text-body-sm text-(--text-muted)">{{
                environment ? copy.robots[environment.robotsPolicy].meaning : ''
              }}</span>
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.access">
            <span
              v-if="!ranges.length"
              key="public"
              >{{ copy.accessPublic }}</span
            >
            <span
              v-else
              key="allowlist"
              class="flex flex-col gap-(--spacing-2xs)"
            >
              <span>{{ rangeCount }}</span>
              <span
                class="text-body-code-sm text-(--text-muted)"
                :title="formatList(ranges)"
                >{{ formatList(ranges) }}</span
              >
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.branchTracking">
            <span
              v-if="environment?.branchTracking"
              key="tracking"
            >
              {{ copy.branchMode[environment.branchTracking.mode] }}
              <code class="text-body-code-sm">{{ environment.branchTracking.branch }}</code>
            </span>
            <span
              v-else
              key="off"
              class="text-(--text-muted)"
              >{{ copy.off }}</span
            >
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.deploymentSetting">
            <TableCellLink
              v-if="environment?.deploymentSetting"
              key="setting"
              :label="environment.deploymentSetting.name"
              to="/settings/build-deployment"
              :destination="copy.settingsDestination"
              icon="az az-deploy-pillar"
            />
            <span
              v-else
              key="none"
              class="text-(--text-muted)"
              >{{ copy.none }}</span
            >
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.id">
            <CopyText
              :value="environment?.id ?? ''"
              :aria-label="copy.copyId"
              size="small"
              :bordered="false"
            />
          </KeyValueList.Item>
          <KeyValueList.Item :label="copy.created">{{ created }}</KeyValueList.Item>
        </KeyValueList>
      </div>
    </template>
  </Card>
</template>
