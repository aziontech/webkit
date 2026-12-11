<script setup lang="ts">
  import { computed } from 'vue'

  import { currentOrganization, currentWorkspace } from '../lib/workspaces'

  const organizationMark = computed(
    () => `linear-gradient(135deg, ${(currentOrganization.value?.colors ?? []).join(', ')})`
  )
</script>

<template>
  <div
    v-if="currentWorkspace"
    class="flex min-w-0 items-center gap-(--spacing-xs) text-label-sm text-(--text-default)"
  >
    <i
      class="az az-folder shrink-0 text-(--text-muted)"
      aria-hidden="true"
    />
    <span class="min-w-0 truncate">{{ currentWorkspace.name }}</span>
    <span
      v-if="currentOrganization"
      class="inline-flex max-w-28 min-w-0 shrink-0 items-center gap-(--spacing-2xs) rounded-(--shape-control) border border-(--border-default) px-(--spacing-2xs) text-label-sm text-(--text-muted)"
    >
      <span
        class="size-2.5 shrink-0 rounded-xs"
        :style="{ backgroundImage: organizationMark }"
        aria-hidden="true"
      />
      <span class="min-w-0 truncate">{{ currentOrganization.name }}</span>
    </span>
  </div>
</template>
