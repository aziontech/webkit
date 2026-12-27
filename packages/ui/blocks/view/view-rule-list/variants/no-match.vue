<script setup lang="ts">
  import { sampleApplicationRules } from '../sample'
  import ViewRuleList from '../view-rule-list.vue'
</script>

<template>
  <ViewRuleList
    :rules="sampleApplicationRules"
    default-search="kubernetes"
  />
</template>
