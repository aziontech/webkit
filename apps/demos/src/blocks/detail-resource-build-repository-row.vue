<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Item from '@aziontech/ui/item'
  import { computed } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './detail-resource.resource-copy'

  export interface BuildRepositoryRowProps {
    /** The connected repository, owner and name; the owner is the account it is connected with. */
    repository: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<BuildRepositoryRowProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    /** Disconnect was pressed. */
    disconnect: [event: MouseEvent]
  }>()

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const account = computed(() => props.repository.split('/')[0] ?? '')
</script>

<template>
  <Item size="small">
    <Item.Media>
      <span
        class="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-(--shape-control) border-(length:--border-width-default) border-(--border-default) bg-(--bg-surface-raised)"
      >
        <i
          class="az az-github text-body-lg text-(--text-default)"
          aria-hidden="true"
        />
      </span>
    </Item.Media>
    <Item.Content>
      <Item.Title>{{ repository }}</Item.Title>
      <Item.Description>{{ copy.connectedWith(account) }}</Item.Description>
    </Item.Content>
    <Item.Actions>
      <Button
        type="button"
        :label="copy.disconnect"
        variant="outline"
        size="medium"
        @click="(event: MouseEvent) => emit('disconnect', event)"
      />
    </Item.Actions>
  </Item>
</template>
