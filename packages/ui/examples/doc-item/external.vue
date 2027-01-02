<script setup>
  import DocItem from '@aziontech/ui/doc-item'
  import ItemList from '@aziontech/ui/item-list'
  import RegistrationFrame from '@aziontech/ui/registration-frame'
</script>

<template>
  <RegistrationFrame class="w-full bg-(--bg-surface)">
    <ItemList>
      <DocItem
        title="Community templates"
        icon="az az-github"
        href="https://github.com/aziontech"
        target="_blank"
      >
        Start a project from a template the community keeps on GitHub.
      </DocItem>
    </ItemList>
  </RegistrationFrame>
</template>
