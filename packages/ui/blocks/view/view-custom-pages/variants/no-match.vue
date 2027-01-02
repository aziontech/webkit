<script setup lang="ts">
  import { sampleCustomPages } from '../sample'
  import ViewCustomPages from '../view-custom-pages.vue'
</script>

<template>
  <ViewCustomPages
    :custom-pages="sampleCustomPages"
    default-text="kubernetes"
  />
</template>
