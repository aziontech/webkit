<script setup>
  import Pagination from '@aziontech/ui/pagination'
</script>

<template>
  <Pagination aria-label="Disabled pages">
    <Pagination.Button
      type="previous"
      aria-label="Previous page"
      disabled
    />
    <Pagination.Button
      type="number"
      aria-label="Page 1"
      disabled
      >1</Pagination.Button
    >
    <Pagination.Button
      type="next"
      aria-label="Next page"
      disabled
    />
  </Pagination>
</template>
