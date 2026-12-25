<script setup>
  import Pagination from '@aziontech/ui/pagination'
</script>

<template>
  <Pagination aria-label="Page numbers">
    <Pagination.Button
      type="number"
      aria-label="Page 1"
      >1</Pagination.Button
    >
    <Pagination.Button
      type="number"
      aria-label="Page 2"
      >2</Pagination.Button
    >
    <Pagination.Button
      type="number"
      aria-label="Page 3"
      >3</Pagination.Button
    >
  </Pagination>
</template>
