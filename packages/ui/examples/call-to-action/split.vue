<script setup>
  import Button from '@aziontech/ui/button'
  import CallToAction from '@aziontech/ui/call-to-action'
</script>

<template>
  <CallToAction
    variant="split"
    eyebrow="Build"
    title="Build once."
    title-muted="Run anywhere."
    description="Get a faster path to launch, less latency, and less infrastructure overhead."
  >
    <template #actions>
      <Button
        variant="secondary"
        label="Start for free"
      />
    </template>
    <template #aside>
      <Button
        variant="outline"
        label="Talk to our team"
      />
    </template>
  </CallToAction>
</template>
