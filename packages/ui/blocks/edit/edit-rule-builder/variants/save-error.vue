<script setup lang="ts">
  import EditRuleBuilder from '../edit-rule-builder.vue'
  import { sampleRule, sampleRuleSources } from '../sample'
</script>

<template>
  <EditRuleBuilder
    :rule="sampleRule"
    :sources="sampleRuleSources"
    error="Rule not saved. You are offline; check your connection and save again."
    default-open
  />
</template>
