<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'

  export interface DeployActionProps {
    /** How many topology changes wait for the next deploy; a warning tag counts them. */
    stagedCount?: number
    /** A deployment is in flight. */
    loading?: boolean
    /** The button's label, e.g. `Build and deploy` under the latest version policy; empty reads Deploy. */
    label?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<DeployActionProps>(), {
    stagedCount: 0,
    loading: false,
    label: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    deploy: [event: MouseEvent]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))
</script>

<template>
  <div class="flex items-center gap-(--spacing-xs)">
    <Tag
      v-if="stagedCount"
      :label="copy.stagedChanges(stagedCount)"
      severity="warning"
      size="small"
    />
    <Button
      :label="label || copy.deploy"
      variant="outline"
      size="medium"
      icon="az az-cloud-upload"
      :loading="loading"
      @click="(event: MouseEvent) => emit('deploy', event)"
    />
  </div>
</template>
