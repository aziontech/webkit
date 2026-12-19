<script setup>
  import IntegrationCard from '@aziontech/ui/integration-card'
</script>

<template>
  <div class="flex w-full max-w-[400px] flex-col gap-(--spacing-sm)">
    <IntegrationCard
      title="Deploy from GitHub"
      vendor="GitHub"
      logo-name="GitHub"
      description="Build and deploy an application on every push to the main branch."
      :badges="[{ label: 'CI/CD' }]"
      installed
    />
  </div>
</template>
