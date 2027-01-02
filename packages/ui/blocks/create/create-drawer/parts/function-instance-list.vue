<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item'
  import { computed } from 'vue'

  import { DRAWER_COPY, type DrawerCopy } from '../lib/drawer-copy'
  import type { FunctionInstanceFunction, FunctionInstanceRecord } from '../lib/function-instance'

  export interface FunctionInstanceListProps {
    /** The function instances of the resource. */
    instances: FunctionInstanceRecord[]
    /** The functions an instance can run, to name each row's function. */
    functions: FunctionInstanceFunction[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DrawerCopy>
  }

  const props = withDefaults(defineProps<FunctionInstanceListProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Add function instance in the header. */
    add: [event: MouseEvent]
    /** Edit on a row. */
    edit: [event: MouseEvent, instance: FunctionInstanceRecord]
    /** Delete on a row. */
    delete: [event: MouseEvent, instance: FunctionInstanceRecord]
  }>()

  const copy = computed<DrawerCopy>(() => ({ ...DRAWER_COPY, ...props.labels }))
  const functionLabel = (value: string) =>
    props.functions.find((option) => option.value === value)?.label ?? ''
</script>

<template>
  <div
    data-block="create/create-drawer"
    class="flex w-full min-w-0 flex-col gap-(--spacing-md)"
  >
    <div class="flex flex-wrap items-center justify-between gap-(--spacing-sm)">
      <h2 class="m-0 text-title-sm text-(--text-default)">
        {{ copy.functionInstances }}
      </h2>
      <Button
        type="button"
        :label="copy.addFunctionInstance"
        variant="outline"
        size="medium"
        icon="az az-plus"
        @click="(event: MouseEvent) => emit('add', event)"
      />
    </div>
    <EmptyState
      v-if="!instances.length"
      bordered
      size="small"
      :heading-level="3"
      :title="copy.noInstances"
      :description="copy.noInstancesDescription"
    />
    <Card
      v-else
      :padded="false"
    >
      <template #default>
        <Item.List :aria-label="copy.functionInstances">
          <Item
            v-for="instance in instances"
            :key="instance.id"
            size="small"
          >
            <Item.Content>
              <Item.Title>{{ instance.name }}</Item.Title>
              <Item.Description>{{ functionLabel(instance.functionId) }}</Item.Description>
            </Item.Content>
            <Item.Actions>
              <IconButton
                icon="az az-pencil"
                variant="ghost"
                size="medium"
                :aria-label="copy.editInstance(instance.name)"
                @click="(event: MouseEvent) => emit('edit', event, instance)"
              />
              <IconButton
                icon="az az-trash"
                variant="ghost"
                size="medium"
                :aria-label="copy.deleteInstance(instance.name)"
                @click="(event: MouseEvent) => emit('delete', event, instance)"
              />
            </Item.Actions>
          </Item>
        </Item.List>
      </template>
    </Card>
  </div>
</template>
