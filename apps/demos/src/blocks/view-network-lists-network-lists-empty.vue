<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { NETWORK_LISTS_COPY, type NetworkListsCopy } from './view-network-lists.network-lists-copy'

  export interface NetworkListsEmptyProps {
    /** Why creating a list is unavailable; set, the button stays focusable, disabled, with this text. */
    createDisabledReason?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<NetworkListsCopy>
  }

  const props = withDefaults(defineProps<NetworkListsEmptyProps>(), {
    createDisabledReason: '',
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
        class="flex-1"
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
            :disabled="Boolean(createDisabledReason)"
            :disabled-reason="createDisabledReason"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </EmptyState>
    </template>
  </Card>
</template>
