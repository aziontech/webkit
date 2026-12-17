<script setup>
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-(--spacing-8) p-(--spacing-8)">
    <Tooltip
      content="Top side"
      side="top"
    >
      <IconButton
        icon="az az-arrow-up"
        aria-label="Top side"
        variant="outline"
        size="medium"
      />
    </Tooltip>
    <Tooltip
      content="End side"
      side="end"
    >
      <IconButton
        icon="az az-arrow-right"
        aria-label="End side"
        variant="outline"
        size="medium"
      />
    </Tooltip>
    <Tooltip
      content="Bottom side"
      side="bottom"
    >
      <IconButton
        icon="az az-arrow-down"
        aria-label="Bottom side"
        variant="outline"
        size="medium"
      />
    </Tooltip>
    <Tooltip
      content="Start side"
      side="start"
    >
      <IconButton
        icon="az az-arrow-left"
        aria-label="Start side"
        variant="outline"
        size="medium"
      />
    </Tooltip>
  </div>
</template>
