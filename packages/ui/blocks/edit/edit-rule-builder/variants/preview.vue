<script setup lang="ts">
  import EditRuleBuilder from '../edit-rule-builder.vue'
  import { sampleRuleSources } from '../sample'
</script>

<template>
  <EditRuleBuilder :sources="sampleRuleSources" />
</template>
