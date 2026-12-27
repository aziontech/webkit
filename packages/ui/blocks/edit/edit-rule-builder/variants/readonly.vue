<script setup lang="ts">
  import EditRuleBuilder from '../edit-rule-builder.vue'
  import { sampleRule, sampleRuleSources } from '../sample'
</script>

<template>
  <EditRuleBuilder
    :rule="sampleRule"
    :sources="sampleRuleSources"
    readonly
    default-open
  />
</template>
