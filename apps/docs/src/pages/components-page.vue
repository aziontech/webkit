<script setup lang="ts">
  import { useHead } from '@unhead/vue'

  import ComponentGrid from '../components/component-grid.vue'
  import { pageTitle } from '../lib/i18n'

  useHead({ title: pageTitle('Components') })
</script>

<template>
  <ComponentGrid />
</template>
