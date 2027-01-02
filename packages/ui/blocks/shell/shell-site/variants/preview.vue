<script setup lang="ts">
  import { sampleFigures, sampleFooter, sampleNavigation } from '../sample'
  import ShellSite from '../shell-site.vue'
</script>

<template>
  <ShellSite
    :navigation="sampleNavigation"
    :footer="sampleFooter"
    :figures="sampleFigures"
  />
</template>
