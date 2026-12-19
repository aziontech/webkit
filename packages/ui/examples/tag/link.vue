<script setup>
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-xs)">
    <TableCellLink
      label="web-app-assets"
      to="/storage/web-app-assets"
      destination="Object Storage"
      icon="az az-inbox"
    />
    <Tooltip content="Open web-app-assets at version 20261209172725">
      <Tag
        label="20261209172725"
        severity="neutral"
        icon="az az-tag"
        href="/storage/web-app-assets?version=20261209172725"
        aria-label="Version 20261209172725 of web-app-assets"
      />
    </Tooltip>
  </div>
</template>
