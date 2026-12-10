<script setup lang="ts">
  import StateFirstUse from '../state-first-use.vue'
</script>

<template>
  <StateFirstUse
    description="This kind of resource starts from scratch: it can't be imported from GitHub or deployed with the CLI yet, and no template creates it."
    :methods="['scratch']"
    :promos="[]"
  />
</template>
