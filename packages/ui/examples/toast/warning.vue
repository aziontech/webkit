<script setup>
  import Button from '@aziontech/ui/button'
  import { toast, Toaster } from '@aziontech/ui/toast'

  const show = () =>
    toast.warning('Request limit at 90%', { description: 'Upgrade the plan to avoid throttling.' })
</script>

<template>
  <Toaster position="bottom-end" />
  <Button
    label="Check request limit"
    variant="outline"
    @click="show"
  />
</template>
