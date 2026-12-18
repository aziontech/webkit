<script setup>
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import { computed, ref } from 'vue'

  const workspaces = [
    { value: 'production', label: 'production' },
    { value: 'staging', label: 'staging' },
    { value: 'docs-site', label: 'docs-site' },
    { value: 'acme-store', label: 'acme-store' }
  ]

  const shown = ref(2)

  const items = computed(() => workspaces.slice(0, shown.value))

  const loadMore = () => {
    shown.value = workspaces.length
  }
</script>

<template>
  <DropdownMenu
    :items="items"
    :more-rows="shown < workspaces.length"
    :more-count="workspaces.length - shown"
    @load-more="loadMore"
  >
    <DropdownMenu.Trigger>
      <Button variant="secondary">Switch workspace</Button>
    </DropdownMenu.Trigger>
  </DropdownMenu>
</template>
