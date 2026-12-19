<script setup>
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
</script>

<template>
  <DropdownMenu>
    <DropdownMenu.Trigger>
      <IconButton
        variant="outline"
        icon="az az-ellipsis"
        aria-label="Workspace actions"
      />
    </DropdownMenu.Trigger>
    <DropdownMenu.Group>
      <DropdownMenu.Item
        value="rename"
        label="Rename"
      />
      <DropdownMenu.Item
        value="duplicate"
        label="Duplicate"
      />
      <DropdownMenu.Item
        value="archive"
        label="Archive"
        disabled
      />
    </DropdownMenu.Group>
  </DropdownMenu>
</template>
