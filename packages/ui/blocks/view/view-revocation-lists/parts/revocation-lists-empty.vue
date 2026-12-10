<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'

  const emit = defineEmits<{
    create: [event: MouseEvent]
  }>()
</script>

<template>
  <Card
    data-block="view/view-revocation-lists"
    :padded="false"
  >
    <template #default>
      <EmptyState
        size="medium"
        icon="az az-shield-check"
        title="No revocation lists yet"
        description="Upload the list a certificate authority publishes, so workloads reject the client certificates it revokes."
      >
        <template #actions>
          <Button
            label="Create revocation list"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </EmptyState>
    </template>
  </Card>
</template>
