<script setup>
  import Button from '@aziontech/ui/button'
  import { toast, Toaster } from '@aziontech/ui/toast'

  const show = () => toast.loading('Deploying acme-store…')
</script>

<template>
  <Toaster position="bottom-end" />
  <Button
    label="Deploy acme-store"
    variant="outline"
    @click="show"
  />
</template>
