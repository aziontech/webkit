<script setup>
  import ClosingCallToActionSection from '@aziontech/ui/closing-call-to-action-section'
</script>

<template>
  <ClosingCallToActionSection
    variant="panel"
    title="Ready to join us?"
    description="See our open positions and find the right fit."
    :primary-action="{ label: 'See open roles', href: '/en/careers/jobs/', trailing: true }"
  />
</template>
