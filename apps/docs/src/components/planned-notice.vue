<script setup lang="ts">
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import type { PlannedKey } from '../lib/areas'
  import { usePageMessages } from '../lib/i18n'

  const props = withDefaults(defineProps<{ page: PlannedKey; team?: boolean }>(), { team: false })

  const t = usePageMessages()
  const lead = computed(() => t.value.planned[props.page].lead)
</script>

<template>
  <section
    class="flex max-w-3xl flex-col gap-(--spacing-lg)"
    data-docs-planned
  >
    <p class="text-body-md text-(--text-default)">{{ lead }}</p>
    <EmptyState
      :title="team ? t.templatesComingSoon : t.comingSoon"
      :description="team ? '' : t.plannedNote"
      :icon="team ? 'az az-lock' : 'az az-file-pen'"
      bordered
    />
  </section>
</template>
