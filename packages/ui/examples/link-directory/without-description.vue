<script setup>
  import LinkDirectoryColumn from '@aziontech/ui/link-directory-column'
  import LinkDirectoryItem from '@aziontech/ui/link-directory-item'
  import LinkDirectoryRoot from '@aziontech/ui/link-directory-root'
</script>

<template>
  <LinkDirectoryRoot
    aria-label="Platform"
    :columns="2"
  >
    <LinkDirectoryColumn title="Compute">
      <LinkDirectoryItem
        icon="az az-functions"
        title="Functions"
        href="/functions"
      />
      <LinkDirectoryItem
        icon="az az-load-balancer"
        title="Load Balancer"
        href="/load-balancer"
      />
    </LinkDirectoryColumn>
    <LinkDirectoryColumn title="Data">
      <LinkDirectoryItem
        icon="az az-sql-database"
        title="SQL Database"
        href="/sql-database"
      />
      <LinkDirectoryItem
        icon="az az-cache"
        title="Cache"
        href="/cache"
      />
    </LinkDirectoryColumn>
  </LinkDirectoryRoot>
</template>
