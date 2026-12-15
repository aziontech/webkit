<script setup lang="ts">
  import { sampleMethods, samplePromos } from '../sample'
  import StateFirstUse from '../state-first-use.vue'
</script>

<template>
  <StateFirstUse
    loading
    :methods="sampleMethods"
    :promos="samplePromos"
  />
</template>
