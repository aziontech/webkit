<script setup>
  import DocItem from '@aziontech/ui/doc-item'
  import ItemList from '@aziontech/ui/item-list'
  import RegistrationFrame from '@aziontech/ui/registration-frame'
</script>

<template>
  <RegistrationFrame class="w-full bg-(--bg-surface)">
    <ItemList>
      <DocItem
        title="Rule"
        icon="az az-filter"
      >
        A condition and the behaviors it runs, checked in order on every request.
      </DocItem>
    </ItemList>
  </RegistrationFrame>
</template>
