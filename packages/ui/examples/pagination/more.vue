<script setup>
  import Pagination from '@aziontech/ui/pagination'
</script>

<template>
  <Pagination aria-label="Pages with an overflow">
    <Pagination.Button
      type="number"
      aria-label="Page 1"
      >1</Pagination.Button
    >
    <Pagination.Button type="more" />
    <Pagination.Button
      type="number"
      aria-label="Page 9"
      >9</Pagination.Button
    >
  </Pagination>
</template>
