<script setup>
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
</script>

<template>
  <DropdownMenu
    :items="[]"
    empty-title="No workspaces yet."
  >
    <DropdownMenu.Trigger>
      <Button variant="secondary">Switch workspace</Button>
    </DropdownMenu.Trigger>
  </DropdownMenu>
</template>
