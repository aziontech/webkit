<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'

  import { initials, types } from './account-hierarchy.hierarchy-model'
  import type { AccountHierarchyResource } from './account-hierarchy.vue'

  export interface HierarchyResourceMarkProps {
    /** The resource the mark stands for: an organization draws its onboarding mark, a group its initials, a workspace the folder glyph. */
    resource: Pick<AccountHierarchyResource, 'name' | 'type' | 'colors'>
  }

  defineProps<HierarchyResourceMarkProps>()
</script>

<template>
  <Avatar
    v-if="resource.type === 'organization'"
    key="organization"
    :label="resource.name"
    :colors="resource.colors"
    pattern="marble"
    size="small"
    variant="square"
  />
  <Avatar
    v-else-if="resource.type === 'group'"
    key="group"
    :label="initials(resource.name)"
    size="small"
    variant="square"
  />
  <span
    v-else
    class="inline-flex size-6 shrink-0 items-center justify-center"
    aria-hidden="true"
  >
    <i
      :class="types[resource.type].icon"
      class="text-body-sm text-(--text-muted)"
    />
  </span>
</template>
