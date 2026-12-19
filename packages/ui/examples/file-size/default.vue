<script setup>
  import FileSize from '@aziontech/ui/file-size'
</script>

<template>
  <ul class="flex flex-col gap-(--spacing-xs)">
    <li><FileSize :bytes="0" /></li>
    <li><FileSize :bytes="512" /></li>
    <li><FileSize :bytes="24678" /></li>
    <li><FileSize :bytes="1258291" /></li>
    <li><FileSize :bytes="5368709120" /></li>
  </ul>
</template>
