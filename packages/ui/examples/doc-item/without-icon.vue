<script setup>
  import DocItem from '@aziontech/ui/doc-item'
  import ItemList from '@aziontech/ui/item-list'
  import RegistrationFrame from '@aziontech/ui/registration-frame'
</script>

<template>
  <RegistrationFrame class="w-full bg-(--bg-surface)">
    <ItemList>
      <DocItem
        title="Binding"
        href="#bindings"
      >
        A named connection from a function to the resource it reads.
      </DocItem>
    </ItemList>
  </RegistrationFrame>
</template>
