<script setup>
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import { computed, ref } from 'vue'

  const workspaces = [
    { value: 'production', label: 'production' },
    { value: 'staging', label: 'staging' }
  ]

  const failed = ref(true)

  const items = computed(() => (failed.value ? [] : workspaces))

  const retry = () => {
    failed.value = false
  }
</script>

<template>
  <DropdownMenu
    :items="items"
    :error="failed ? 'Could not load the workspaces.' : ''"
    @retry="retry"
  >
    <DropdownMenu.Trigger>
      <Button variant="secondary">Switch workspace</Button>
    </DropdownMenu.Trigger>
  </DropdownMenu>
</template>
