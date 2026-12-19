<script setup>
  import Button from '@aziontech/ui/button'
  import { toast, Toaster } from '@aziontech/ui/toast'

  const show = () =>
    toast.success('Deployment finished', { description: 'acme-store is live on example.com.' })
</script>

<template>
  <Toaster position="bottom-end" />
  <Button
    label="Deploy acme-store"
    variant="outline"
    @click="show"
  />
</template>
