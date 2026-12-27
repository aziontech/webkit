<script setup lang="ts">
  import EditRuleBuilder from '../edit-rule-builder.vue'
  import { sampleFirewallPhases, sampleFirewallRule, sampleRuleSources } from '../sample'
</script>

<template>
  <EditRuleBuilder
    :rule="sampleFirewallRule"
    :phases="sampleFirewallPhases"
    :sources="sampleRuleSources"
    default-open
  />
</template>
