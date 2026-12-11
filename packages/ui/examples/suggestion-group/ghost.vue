<script setup>
  import SuggestionGroup from '@aziontech/ui/suggestion-group'

  const items = [
    { id: 'deploy', label: 'Deploy a Next.js app from GitHub' },
    { id: 'waf', label: 'Protect my site with a WAF' },
    { id: 'cache', label: 'Explain why my cache hit ratio dropped' }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-sm)">
    <SuggestionGroup
      :items="items"
      orientation="vertical"
      variant="ghost"
    />
  </div>
</template>
