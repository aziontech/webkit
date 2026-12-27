<script setup lang="ts">
  import Item from '@aziontech/ui/item'
  import ListState from '@aziontech/ui/list-state'

  import PickerWireRows from './create-resource-picker-picker-wire-rows.vue'
</script>

<template>
  <ListState
    size="small"
    loading
  >
    <template #loading>
      <Item.List aria-hidden="true">
        <PickerWireRows :count="5" />
      </Item.List>
    </template>
  </ListState>
</template>
