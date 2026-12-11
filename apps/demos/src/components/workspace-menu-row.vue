<script setup lang="ts">
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
</script>

<template>
  <DropdownMenu.Item
    value="switch-account"
    label="Switch account"
    command="mod+O"
  >
    <template #leading>
      <i
        class="az az-arrow-right-left"
        aria-hidden="true"
      />
    </template>
  </DropdownMenu.Item>
</template>
