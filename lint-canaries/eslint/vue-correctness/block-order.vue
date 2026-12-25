<template>
  <button type="button">{{ label }}</button>
</template>

<script setup lang="ts">
  // CANARY — must keep failing vue/block-order.
  // The template block appears above the script block.
  const label = 'Deploy'
</script>
