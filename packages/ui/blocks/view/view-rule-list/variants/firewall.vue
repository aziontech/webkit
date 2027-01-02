<script setup lang="ts">
  import { sampleFirewallRules } from '../sample'
  import ViewRuleList from '../view-rule-list.vue'
</script>

<template>
  <ViewRuleList
    subject="firewall"
    :rules="sampleFirewallRules"
  />
</template>
