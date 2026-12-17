<script setup>
  import Button from '@aziontech/ui/button'
  import { toast, Toaster } from '@aziontech/ui/toast'

  const show = () =>
    toast.error('Deploy failed', { description: 'Check the build log for details.' })
</script>

<template>
  <Toaster position="bottom-end" />
  <Button
    label="Deploy acme-store"
    variant="outline"
    @click="show"
  />
</template>
