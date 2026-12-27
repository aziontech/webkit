<script setup lang="ts">
  import { sampleApplicationRules } from '../sample'
  import ViewRuleList from '../view-rule-list.vue'
</script>

<template>
  <ViewRuleList
    :rules="sampleApplicationRules"
    :default-edits="[
      { phase: 'request', id: 're-docs', to: 2 },
      { phase: 'request', id: 're-maintenance', active: true },
      { phase: 'response', id: 're-security-headers', to: 0 }
    ]"
    default-review-open
  />
</template>
