<script setup>
  import ClosingCallToActionSection from '@aziontech/ui/closing-call-to-action-section'
</script>

<template>
  <ClosingCallToActionSection
    variant="primary"
    title="Build, run, and protect applications everywhere."
    description="Get faster launches, lower latency, and less infrastructure overhead from day one."
    :primary-action="{ label: 'Start for free', href: '/signup' }"
    :secondary-action="{ label: 'Docs', href: '/docs', trailing: true }"
  />
</template>
