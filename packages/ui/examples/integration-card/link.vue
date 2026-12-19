<script setup>
  import Button from '@aziontech/ui/button'
  import IntegrationCard from '@aziontech/ui/integration-card'
</script>

<template>
  <IntegrationCard
    class="w-full max-w-[400px]"
    title="Waiting Room"
    vendor="Acme Inc."
    logo="az az-hourglass"
    description="Queue visitors during a traffic surge and let them in as capacity frees up."
    :badges="[{ label: 'Application' }]"
    href="#waiting-room"
  >
    <template #actions>
      <Button
        label="Install"
        variant="outline"
        size="small"
      />
    </template>
  </IntegrationCard>
</template>
