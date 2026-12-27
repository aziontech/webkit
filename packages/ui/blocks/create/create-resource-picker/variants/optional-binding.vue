<script setup lang="ts">
  import FirewallBinding from '../parts/firewall-binding.vue'
  import { sampleFirewalls } from '../sample'
</script>

<template>
  <FirewallBinding
    project-name="web-app"
    :firewalls="sampleFirewalls"
  />
</template>
