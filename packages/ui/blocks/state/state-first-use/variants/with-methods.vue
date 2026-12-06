<script setup lang="ts">
  import { sampleMethods, samplePromos } from '../sample'
  import StateFirstUse from '../state-first-use.vue'
</script>

<template>
  <StateFirstUse
    :methods="sampleMethods"
    :promos="samplePromos"
  />
</template>
