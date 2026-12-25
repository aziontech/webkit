<script setup lang="ts">
  import CopyButton from '@aziontech/ui/copy-button'
  import Input from '@aziontech/ui/input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import Item from '@aziontech/ui/item'
  import { computed } from 'vue'

  import { CREATE_UNAVAILABLE_COPY, type CreateUnavailableCopy } from '../create-unavailable-copy'

  export interface CreateUnavailableCliProps {
    /** The command the row shows and copies. */
    command: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CreateUnavailableCopy>
  }

  const props = withDefaults(defineProps<CreateUnavailableCliProps>(), {
    labels: () => ({})
  })

  const copy = computed<CreateUnavailableCopy>(() => ({
    ...CREATE_UNAVAILABLE_COPY,
    ...props.labels
  }))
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
          <Item.Title>{{ copy.cliTitle }}</Item.Title>
          <Item.Description>{{ copy.cliDescription }}</Item.Description>
        </Item.Content>
        <div class="flex basis-full justify-end md:max-w-(--container-3xs) md:flex-1 md:basis-auto">
          <Item.Actions class="w-full">
            <InputGroupRoot class="w-full">
              <Input
                :model-value="command"
                class="min-w-0 flex-1"
                :aria-label="copy.cliCommand"
                readonly
                monospace
                :spellcheck="false"
              />
              <CopyButton
                :value="command"
                :aria-label="copy.copyCliCommand"
                :copied-label="copy.commandCopied"
                size="small"
              />
            </InputGroupRoot>
          </Item.Actions>
        </div>
      </Item>
    </Item.List>
  </div>
</template>
