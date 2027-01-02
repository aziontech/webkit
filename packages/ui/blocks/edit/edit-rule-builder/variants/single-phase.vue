<script setup lang="ts">
  import EditRuleBuilder from '../edit-rule-builder.vue'
  import { FIREWALL_RULE_SOURCES } from '../lib/firewall-rules-copy'
  import { sampleFirewallRule, sampleFirewallSources } from '../sample'
</script>

<template>
  <EditRuleBuilder
    :rule="sampleFirewallRule"
    :phases="[]"
    :sources="{ ...FIREWALL_RULE_SOURCES, ...sampleFirewallSources }"
    default-open
  />
</template>
