<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import AccountHierarchy, { type AccountHierarchyResource } from '../account-hierarchy.vue'
  import { useSampleHierarchy } from '../sample-requests'

  const { page, on } = useSampleHierarchy()
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const remove = (event: Event, removed: AccountHierarchyResource[]) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      on.delete(event, removed)
      deleting.value = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <AccountHierarchy
    v-bind="page"
    :deleting="deleting"
    v-on="{ ...on, delete: remove }"
  />
</template>
