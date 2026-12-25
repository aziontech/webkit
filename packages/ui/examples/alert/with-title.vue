<script setup>
  import Alert from '@aziontech/ui/alert'
  import Link from '@aziontech/ui/link'
</script>

<template>
  <Alert
    severity="warning"
    title="Request limit at 90%"
    action-label="Upgrade plan"
    closable
  >
    Requests above the limit are throttled until the cycle resets.
    <Link
      inline
      href="/billing/usage"
      >Review usage</Link
    >.
  </Alert>
</template>
