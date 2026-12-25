<script setup>
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { ref } from 'vue'

  const open = ref(false)
  const domains = [
    'example.com',
    'www.example.com',
    'app.example.com',
    'api.example.com',
    'docs.example.com',
    'status.example.com',
    'shop.example.com',
    'blog.example.com',
    'cdn.example.com',
    'assets.example.com',
    'media.example.com',
    'auth.example.com',
    'admin.example.com',
    'staging.example.com',
    'preview.example.com',
    'example.org',
    'www.example.org',
    'example.net'
  ]
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    title="Remove 18 domains"
    description="Traffic sent to these domains stops getting a response. You can add them again later."
    confirm-label="Remove domains"
    @confirm="open = false"
  >
    <template #trigger>
      <Button
        label="Remove domains"
        variant="outline"
        size="medium"
      />
    </template>
    <ul class="m-0 flex list-none flex-col p-0">
      <li
        v-for="domain in domains"
        :key="domain"
        class="flex min-h-(--height-row-md) items-center border-b border-(--border-muted) text-body-sm text-(--text-default) last:border-b-0"
      >
        {{ domain }}
      </li>
    </ul>
  </ConfirmDialog>
</template>
