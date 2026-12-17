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
        aria-label="Editor actions"
      />
    </DropdownMenu.Trigger>
    <DropdownMenu.Group>
      <DropdownMenu.Item
        value="go-to-file"
        label="Go to file"
        command="mod+P"
      />
      <DropdownMenu.Item
        value="find"
        label="Find"
        command="mod+F"
      />
      <DropdownMenu.Item
        value="save"
        label="Save"
        command="mod+S"
      />
    </DropdownMenu.Group>
  </DropdownMenu>
</template>
