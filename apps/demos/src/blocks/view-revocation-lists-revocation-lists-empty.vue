<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { REVOCATION_LISTS_COPY, type RevocationListsCopy } from './view-revocation-lists.revocation-lists-copy'

  export interface RevocationListsEmptyProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RevocationListsCopy>
  }

  const props = withDefaults(defineProps<RevocationListsEmptyProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    create: [event: MouseEvent]
  }>()

  const copy = computed<RevocationListsCopy>(() => ({ ...REVOCATION_LISTS_COPY, ...props.labels }))
</script>

<template>
  <Card
    data-block="view/view-revocation-lists"
    :padded="false"
  >
    <template #default>
      <EmptyState
        class="flex-1"
        size="medium"
        icon="az az-shield-check"
        :title="copy.emptyTitle"
        :description="copy.createDescription"
      >
        <template #actions>
          <Button
            :label="copy.createRevocationList"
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
