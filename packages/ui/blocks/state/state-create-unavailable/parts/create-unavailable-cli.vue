<script setup lang="ts">
  import CopyButton from '@aziontech/ui/copy-button'
  import Input from '@aziontech/ui/input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import Item from '@aziontech/ui/item'

  export interface CreateUnavailableCliProps {
    /** The command the row shows and copies. */
    command: string
  }

  defineProps<CreateUnavailableCliProps>()
</script>

<template>
  <div class="border-t border-(--border-muted)">
    <Item.List>
      <Item>
        <Item.Media type="icon">
          <i
            class="az az-terminal text-body-lg leading-none text-(--text-default)"
            aria-hidden="true"
          />
        </Item.Media>
        <Item.Content>
          <Item.Title>Via CLI</Item.Title>
          <Item.Description
            >Run the command in your project to create it from a terminal.</Item.Description
          >
        </Item.Content>
        <div class="flex basis-full justify-end md:max-w-(--container-3xs) md:flex-1 md:basis-auto">
          <Item.Actions class="w-full">
            <InputGroupRoot class="w-full">
              <Input
                :model-value="command"
                class="min-w-0 flex-1"
                aria-label="Via CLI command"
                readonly
                monospace
                :spellcheck="false"
              />
              <CopyButton
                :value="command"
                aria-label="Copy the Via CLI command"
                copied-label="Command copied"
                size="small"
              />
            </InputGroupRoot>
          </Item.Actions>
        </div>
      </Item>
    </Item.List>
  </div>
</template>
