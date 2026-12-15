<script setup lang="ts">
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Skeleton from '@aziontech/ui/skeleton'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, onMounted } from 'vue'

  import { DEPLOY_DRAWER_COPY, type DeployDrawerCopy } from './create-deploy-drawer.deploy-drawer-copy'

  export interface DeployLoadingProps {
    /** What a target is called; empty reads Environment. */
    targetLabel?: string
    /** The hint under the target section; empty uses the environment hint. */
    targetHint?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeployDrawerCopy>
  }

  const props = withDefaults(defineProps<DeployLoadingProps>(), {
    targetLabel: '',
    targetHint: '',
    labels: () => ({})
  })

  const copy = computed<DeployDrawerCopy>(() => ({ ...DEPLOY_DRAWER_COPY, ...props.labels }))

  const { announce } = useAnnouncer()
  onMounted(() => announce(copy.value.loadingTargets))
</script>

<template>
  <div
    class="flex min-w-0 flex-col"
    aria-busy="true"
  >
    <SettingsGroup
      :label="copy.resources"
      :hint="copy.resourcesHint"
    >
      <div aria-hidden="true">
        <Skeleton height="var(--size-40)" />
      </div>
    </SettingsGroup>

    <SettingsGroup
      :label="targetLabel || copy.environment"
      :hint="targetHint || copy.environmentHint"
    >
      <div
        class="flex min-w-0 flex-col gap-(--spacing-xs)"
        aria-hidden="true"
      >
        <Skeleton
          v-for="row in 2"
          :key="row"
          height="var(--size-16)"
        />
      </div>
    </SettingsGroup>

    <span class="sr-only">
      {{ copy.loadingTargets }}
    </span>
  </div>
</template>
