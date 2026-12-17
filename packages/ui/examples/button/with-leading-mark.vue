<script setup>
  import Button from '@aziontech/ui/button'
</script>

<template>
  <Button
    variant="outline"
    size="medium"
    label="Deploy now"
    icon="az az-chevron-right"
    icon-position="trailing"
    animated
    #leading
  >
    <i
      class="az az-azion text-(--primary)"
      aria-hidden="true"
    />
  </Button>
</template>
