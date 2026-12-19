<script setup lang="ts">
  import { sampleUnlockedApplicationRules } from '../sample'
  import ViewRuleList from '../view-rule-list.vue'
</script>

<template>
  <ViewRuleList
    :rules="sampleUnlockedApplicationRules"
    :show-status="false"
  />
</template>
