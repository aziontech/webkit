<script setup lang="ts">
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { computed, onMounted } from 'vue'

  import { DEPLOYMENT_LOGS_COPY, type DeploymentLogsCopy } from './detail-deployment-logs.deployment-logs-copy'

  export interface CloningWireProps {
    /** The repository being cloned, as owner and name. */
    repository: string
    /** The account the repository is cloned into. */
    destination: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DeploymentLogsCopy>
  }

  const props = withDefaults(defineProps<CloningWireProps>(), { labels: () => ({}) })

  const copy = computed<DeploymentLogsCopy>(() => ({ ...DEPLOYMENT_LOGS_COPY, ...props.labels }))

  const { announce } = useAnnouncer()
  onMounted(() => announce(copy.value.cloning(props.repository, props.destination)))
</script>

<template>
  <div
    class="flex h-60 animate-fade-in items-center justify-center p-(--spacing-lg) motion-reduce:animate-none"
  >
    <p class="sr-only">
      {{ copy.cloning(repository, destination) }}
    </p>
    <div
      class="flex items-center"
      aria-hidden="true"
    >
      <span
        class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-card) border border-(--border-default) bg-(--bg-canvas) text-(--text-default)"
      >
        <i class="az az-github text-body-lg leading-none" />
      </span>
      <svg
        class="h-0.5 w-20 shrink-0 text-(--primary)"
        viewBox="0 0 80 2"
        preserveAspectRatio="none"
      >
        <line
          x1="0"
          y1="1"
          x2="80"
          y2="1"
          stroke="currentColor"
          stroke-width="2"
          stroke-dasharray="2 4"
          class="animate-flow-dash motion-reduce:animate-none"
        />
      </svg>
      <span
        class="flex size-20 shrink-0 items-center justify-center rounded-(--shape-card) border border-(--border-default) bg-(--bg-canvas) text-(--primary)"
      >
        <i class="az az-azion text-heading-lg leading-none" />
      </span>
    </div>
  </div>
</template>
