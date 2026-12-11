<script setup lang="ts">
  import Skeleton from '@aziontech/ui/skeleton'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, onMounted } from 'vue'

  import { DEPLOY_TEMPLATE_COPY, type DeployTemplateCopy } from './create-deploy-template.deploy-template-copy'
  import type { DeployTemplateLabels } from './create-deploy-template.vue'

  export interface DeploySettingsLoadingProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeployTemplateLabels
  }

  const props = withDefaults(defineProps<DeploySettingsLoadingProps>(), {
    labels: () => ({})
  })

  const copy = computed<DeployTemplateCopy>(() => ({ ...DEPLOY_TEMPLATE_COPY, ...props.labels }))

  const { announce } = useAnnouncer()
  onMounted(() => announce(copy.value.settingsLoading))
</script>

<template>
  <div
    class="flex flex-col gap-(--spacing-lg)"
    aria-busy="true"
  >
    <div
      v-for="row in 3"
      :key="row"
      class="flex flex-col gap-(--spacing-xs)"
      aria-hidden="true"
    >
      <Skeleton
        width="30%"
        height="var(--size-4)"
      />
      <Skeleton height="var(--size-10)" />
      <Skeleton
        width="55%"
        height="var(--size-3)"
      />
    </div>
    <span class="sr-only">
      {{ copy.settingsLoading }}
    </span>
  </div>
</template>
