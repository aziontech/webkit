<script setup lang="ts">
  import { computed } from 'vue'

  import { DEPLOY_TEMPLATE_COPY, type DeployTemplateCopy } from './create-deploy-template.deploy-template-copy'
  import type { DeployTemplateLabels } from './create-deploy-template.vue'

  export interface DeployHeadingProps {
    /** The project deploys once, from uploaded files, instead of on every push of a repository. */
    once?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeployTemplateLabels
  }

  const props = withDefaults(defineProps<DeployHeadingProps>(), {
    once: false,
    labels: () => ({})
  })

  const copy = computed<DeployTemplateCopy>(() => ({ ...DEPLOY_TEMPLATE_COPY, ...props.labels }))
</script>

<template>
  <div class="flex flex-col gap-(--spacing-2xs)">
    <h2 class="text-title-sm text-(--text-default)">{{ copy.headingTitle }}</h2>
    <p
      v-if="once"
      class="text-body-sm text-pretty text-(--text-muted)"
    >
      {{ copy.headingOnce }}
    </p>
    <p
      v-else
      class="text-body-sm text-pretty text-(--text-muted)"
    >
      {{ copy.headingPush }}
    </p>
  </div>
</template>
