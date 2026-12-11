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
        ? `${removed[0]?.name} was deleted.`
        : `${removed.length} applications were deleted.`,
      { closable: true }
    )
  }
</script>

<template>
  <ViewCard
    :applications="applications"
    @create="router.push('/app/create')"
    @delete="onDelete"
  />
</template>
