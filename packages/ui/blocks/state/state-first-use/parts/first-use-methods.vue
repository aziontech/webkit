<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import Input from '@aziontech/ui/input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import Item from '@aziontech/ui/item'

  import type { FirstUseMethod } from '../state-first-use.vue'

  export interface FirstUseMethodsProps {
    /** One row per way to create the first resource. */
    methods: FirstUseMethod[]
  }

  defineProps<FirstUseMethodsProps>()

  const emit = defineEmits<{
    select: [event: MouseEvent, method: FirstUseMethod]
  }>()
</script>

<template>
  <div class="border-t border-(--border-muted)">
    <Item.List>
      <Item
        v-for="method in methods"
        :key="method.id"
      >
        <Item.Media type="icon">
          <i
            :class="method.icon"
            class="text-body-lg leading-none text-(--text-default)"
            aria-hidden="true"
          />
        </Item.Media>
        <Item.Content>
          <Item.Title>{{ method.title }}</Item.Title>
          <Item.Description>{{ method.description }}</Item.Description>
        </Item.Content>
        <div
          v-if="method.command && !method.action"
          class="flex basis-full md:basis-auto md:max-w-(--container-3xs) md:flex-1 justify-end"
        >
          <Item.Actions class="w-full">
            <InputGroupRoot class="w-full">
              <Input
                :model-value="method.command"
                class="min-w-0 flex-1"
                :aria-label="`${method.title} command`"
                readonly
                monospace
                :spellcheck="false"
              />
              <CopyButton
                :value="method.command"
                :aria-label="`Copy the ${method.title} command`"
                copied-label="Command copied"
                size="small"
              />
            </InputGroupRoot>
          </Item.Actions>
        </div>
        <Item.Actions v-else-if="method.action">
          <Button
            :label="method.action"
            :variant="method.primary ? 'primary' : 'outline'"
            size="medium"
            @click="(event: MouseEvent) => emit('select', event, method)"
          />
        </Item.Actions>
      </Item>
    </Item.List>
  </div>
</template>
