<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Item from '@aziontech/ui/item'
  import { computed } from 'vue'

  export interface BuildRepositoryRowProps {
    /** The connected repository, owner and name; the owner is the account it is connected with. */
    repository: string
  }

  const props = defineProps<BuildRepositoryRowProps>()

  const emit = defineEmits<{
    disconnect: [event: MouseEvent]
  }>()

  const account = computed(() => props.repository.split('/')[0] ?? '')
</script>

<template>
  <Item size="small">
    <Item.Media>
      <span
        class="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-(--shape-control) border-(length:--border-width-default) border-(--border-muted) bg-(--bg-surface-raised)"
      >
        <i
          class="az az-github text-body-lg text-(--text-default)"
          aria-hidden="true"
        />
      </span>
    </Item.Media>
    <Item.Content>
      <Item.Title>{{ repository }}</Item.Title>
      <Item.Description>Connected with {{ account }}</Item.Description>
    </Item.Content>
    <Item.Actions>
      <Button
        type="button"
        label="Disconnect"
        variant="outline"
        size="medium"
        @click="(event: MouseEvent) => emit('disconnect', event)"
      />
    </Item.Actions>
  </Item>
</template>
