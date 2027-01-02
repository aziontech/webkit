<script setup lang="ts">
  import { sampleApplicationRules } from '../sample'
  import ViewRuleList from '../view-rule-list.vue'

  const reason =
    "Version 4 serves production traffic, so its rules can't change. Create a new version to edit them."
</script>

<template>
  <ViewRuleList
    :rules="sampleApplicationRules"
    readonly
    :readonly-reason="reason"
  />
</template>
