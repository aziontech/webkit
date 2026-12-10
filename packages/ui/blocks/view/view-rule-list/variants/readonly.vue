<script setup lang="ts">
  import ViewRuleList from '../view-rule-list.vue'

  const reason =
    "Version 4 serves production traffic, so its rules can't change. Create a new version to edit them."
</script>

<template>
  <ViewRuleList
    readonly
    :readonly-reason="reason"
  />
</template>
