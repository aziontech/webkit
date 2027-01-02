<script setup>
  import Button from '@aziontech/ui/button'
  import Link from '@aziontech/ui/link'
</script>

<template>
  <p class="max-w-(--container-sm) text-body-sm text-(--text-muted)">
    Code does not match?
    <Button
      variant="link"
      inline
      label="Enter the code"
    />
    or read
    <Link
      inline
      href="https://example.com/docs/device-sign-in"
      >how device sign-in works</Link
    >.
  </p>
</template>
