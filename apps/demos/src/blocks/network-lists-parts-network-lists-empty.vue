<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { NETWORK_LISTS_COPY, type NetworkListsCopy } from './network-lists.network-lists-copy'

  export interface NetworkListsEmptyProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<NetworkListsCopy>
  }

  const props = withDefaults(defineProps<NetworkListsEmptyProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    create: [event: MouseEvent]
  }>()

  const copy = computed<NetworkListsCopy>(() => ({ ...NETWORK_LISTS_COPY, ...props.labels }))
</script>

<template>
  <Card
    data-block="view/view-network-lists"
    :padded="false"
  >
    <template #default>
      <EmptyState
        size="medium"
        icon="az az-network-lists"
        :title="copy.emptyTitle"
        :description="copy.emptyDescription"
      >
        <template #actions>
          <Button
            :label="copy.createNetworkList"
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
