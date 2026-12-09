<script setup>
  import Meter from '@aziontech/ui/meter'
</script>

<template>
  <div class="flex max-w-md flex-col gap-(--spacing-md)">
    <Meter
      v-for="size in ['small', 'medium', 'large']"
      :key="size"
      :label="`Size ${size}`"
      :value="60"
      :size="size"
    />
  </div>
</template>
