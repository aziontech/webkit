<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CopyText from '@aziontech/ui/copy-text'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Link from '@aziontech/ui/link'
  import Skeleton from '@aziontech/ui/skeleton'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import type { DetailEnvironmentRecord } from '../detail-environment.vue'
  import { BRANCH_MODE, POLICY, ROBOTS } from '../lib/environment-vocabulary'

  export interface EnvironmentSummaryCardProps {
    /** The environment; null while it loads. */
    environment: DetailEnvironmentRecord | null
    /** The version the environment serves now; empty when nothing serves it. */
    servingVersion?: string
    /** The version a running deployment builds; empty when none runs. */
    deployingVersion?: string
  }

  const props = withDefaults(defineProps<EnvironmentSummaryCardProps>(), {
    servingVersion: '',
    deployingVersion: ''
  })

  const { formatRelativeTime, formatList, formatNumber } = useLocale()
  const created = computed(() =>
    props.environment
      ? `${formatRelativeTime(props.environment.createdAt)} by ${props.environment.createdBy}`
      : ''
  )
  const ranges = computed(() => props.environment?.ipAllowlist ?? [])
  const rangeCount = computed(() => {
    const count = ranges.value.length
    return `IP allowlist, ${formatNumber(count)} ${count === 1 ? 'entry' : 'entries'}`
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
            :label="servingVersion ? `Serving ${servingVersion}` : 'No deployment'"
          />
          <StatusIndicator
            v-if="deployingVersion"
            severity="info"
            loading
            :label="`Deploying ${deployingVersion}`"
          />
        </div>
      </div>
      <div class="p-(--spacing-md)">
        <KeyValueList
          :columns="3"
          :loading="!environment"
          aria-label="Environment details"
        >
          <KeyValueList.Item label="Service">
            <Link
              :label="environment?.service.name ?? ''"
              :href="`/workloads/${environment?.service.id ?? ''}`"
              size="small"
            />
          </KeyValueList.Item>
          <KeyValueList.Item label="Deployment policy">
            <span class="flex flex-col">
              <span>{{ environment ? POLICY[environment.deploymentPolicy].label : '' }}</span>
              <span class="text-body-sm text-(--text-muted)">{{
                environment ? POLICY[environment.deploymentPolicy].meaning : ''
              }}</span>
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item label="Robots policy">
            <span class="flex flex-col">
              <span>{{ environment ? ROBOTS[environment.robotsPolicy].label : '' }}</span>
              <span class="text-body-sm text-(--text-muted)">{{
                environment ? ROBOTS[environment.robotsPolicy].meaning : ''
              }}</span>
            </span>
          </KeyValueList.Item>
          <KeyValueList.Item label="Access">
            <span
              v-if="!ranges.length"
              key="public"
              >Public</span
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
          <KeyValueList.Item label="Branch tracking">
            <span
              v-if="environment?.branchTracking"
              key="tracking"
            >
              {{ BRANCH_MODE[environment.branchTracking.mode] }}
              <code class="text-body-code-sm">{{ environment.branchTracking.branch }}</code>
            </span>
            <span
              v-else
              key="off"
              class="text-(--text-muted)"
              >Off</span
            >
          </KeyValueList.Item>
          <KeyValueList.Item label="Deployment Setting">
            <Link
              v-if="environment?.deploymentSetting"
              key="setting"
              :label="environment.deploymentSetting.name"
              :href="`/deployment-settings/${environment.deploymentSetting.id}`"
              size="small"
            />
            <span
              v-else
              key="none"
              class="text-(--text-muted)"
              >None</span
            >
          </KeyValueList.Item>
          <KeyValueList.Item label="ID">
            <CopyText
              :value="environment?.id ?? ''"
              aria-label="Copy environment ID"
              size="small"
            />
          </KeyValueList.Item>
          <KeyValueList.Item label="Created">{{ created }}</KeyValueList.Item>
        </KeyValueList>
      </div>
    </template>
  </Card>
</template>
