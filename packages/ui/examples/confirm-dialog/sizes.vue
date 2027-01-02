<script setup>
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { ref } from 'vue'

  const smallOpen = ref(false)
  const mediumOpen = ref(false)
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-md)">
    <ConfirmDialog
      v-model:open="smallOpen"
      size="small"
      title="Remove domain"
      description="Traffic sent to shop.example.com stops getting a response. You can add the domain again later."
      confirm-label="Remove domain"
      @confirm="smallOpen = false"
    >
      <template #trigger>
        <Button
          label="Small"
          variant="outline"
          size="medium"
        />
      </template>
    </ConfirmDialog>
    <ConfirmDialog
      v-model:open="mediumOpen"
      size="medium"
      title="Delete application"
      description="The application acme-store, its rules and its cache settings are deleted. Domains that point to it stop getting a response."
      confirmation-phrase="acme-store"
      confirm-label="Delete application"
      @confirm="mediumOpen = false"
    >
      <template #trigger>
        <Button
          label="Medium"
          variant="outline"
          size="medium"
        />
      </template>
    </ConfirmDialog>
  </div>
</template>
