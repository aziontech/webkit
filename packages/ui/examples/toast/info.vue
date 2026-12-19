<script setup>
  import Button from '@aziontech/ui/button'
  import { toast, Toaster } from '@aziontech/ui/toast'

  const show = () =>
    toast.info('Maintenance on March 4', { description: 'From 02:00 to 03:00 UTC.' })
</script>

<template>
  <Toaster position="bottom-end" />
  <Button
    label="Show maintenance notice"
    variant="outline"
    @click="show"
  />
</template>
