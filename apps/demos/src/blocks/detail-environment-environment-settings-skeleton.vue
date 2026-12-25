<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Skeleton from '@aziontech/ui/skeleton'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, onMounted } from 'vue'

  import { ENVIRONMENT_COPY, type EnvironmentCopy } from './detail-environment.environment-copy'

  export interface EnvironmentSettingsSkeletonProps {
    /** Replaces any string of the copy catalog, key by key. */
    labels?: Partial<EnvironmentCopy>
  }

  const props = withDefaults(defineProps<EnvironmentSettingsSkeletonProps>(), {
    labels: () => ({})
  })

  const copy = computed<EnvironmentCopy>(() => ({ ...ENVIRONMENT_COPY, ...props.labels }))
  const groups = computed(() => [
    { label: copy.value.general, rows: ['6rem', '8rem'] },
    { label: copy.value.settingsGroup, rows: ['9rem', '7rem'] },
    { label: copy.value.protection, rows: ['7rem'] },
    { label: copy.value.branchTracking, rows: ['8rem'] }
  ])

  const { announce } = useAnnouncer()
  onMounted(() => announce(copy.value.settingsLoading))
</script>

<template>
  <div
    data-block="detail/detail-environment"
    aria-busy="true"
    class="flex min-w-0 flex-col"
    data-testid="environment-settings-skeleton"
  >
    <span class="sr-only">{{ copy.settingsLoading }}</span>
    <SettingsGroup
      v-for="group in groups"
      :key="group.label"
      :label="group.label"
    >
      <Card :padded="false">
        <template #default>
          <div class="flex flex-col divide-y divide-(--border-default)">
            <div
              v-for="(width, index) in group.rows"
              :key="index"
              class="flex items-center justify-between gap-(--spacing-md) p-(--spacing-md)"
            >
              <Skeleton
                :width="width"
                height="0.875rem"
              />
              <Skeleton
                width="40%"
                height="2rem"
              />
            </div>
          </div>
        </template>
      </Card>
    </SettingsGroup>
  </div>
</template>
