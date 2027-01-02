<script setup>
  import Alert from '@aziontech/ui/alert'
  import Link from '@aziontech/ui/link'
</script>

<template>
  <Alert severity="warning">
    This workload is close to its request limit. Review the
    <Link
      inline
      href="/billing/usage"
      >usage report</Link
    >
    or
    <Link
      inline
      href="/billing/plans"
      >upgrade the plan</Link
    >
    to avoid throttling.
  </Alert>
</template>
