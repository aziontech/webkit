<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { useRouter } from 'vue-router'

  import ViewCard, { type CardViewApplication } from '../blocks/view-card.vue'
  import { applications, removeApplications } from '../lib/products'

  const router = useRouter()

  const onDelete = (_event: Event, removed: CardViewApplication[]) => {
    removeApplications(removed)
    toast.success(
      removed.length === 1
        ? `${removed[0]?.name} deleted.`
        : `${removed.length} applications deleted.`,
      { closable: true }
    )
  }
</script>

<template>
  <ViewCard
    :applications="applications"
    :application-href="
      (application: CardViewApplication) => `/console/applications/${application.id}`
    "
    @create="router.push('/console/create')"
    @delete="onDelete"
  />
</template>
