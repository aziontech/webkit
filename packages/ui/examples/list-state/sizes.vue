<script setup>
  import ListState from '@aziontech/ui/list-state'
</script>

<template>
  <div class="flex w-full flex-col gap-(--layout-group-gap)">
    <div
      class="w-full max-w-(--container-xs) rounded-(--shape-control) border border-(--border-default) p-(--spacing-2xs)"
    >
      <ListState
        size="small"
        filtered
        no-match="No regions match “sao”"
      />
    </div>
    <ListState
      filtered
      no-match="No regions match “sao”"
    />
  </div>
</template>
