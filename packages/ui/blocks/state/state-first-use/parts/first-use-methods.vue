<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import Input from '@aziontech/ui/input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import Item from '@aziontech/ui/item'

  export interface FirstUseMethodsProps {
    /** The command the Via CLI row shows and copies. */
    command: string
  }

  defineProps<FirstUseMethodsProps>()

  const emit = defineEmits<{
    import: [event: MouseEvent]
    create: [event: MouseEvent]
  }>()
</script>

<template>
  <div class="border-t border-(--border-muted)">
    <Item.List>
      <Item>
        <Item.Media type="icon">
          <i
            class="az az-github text-body-lg leading-none text-(--text-default)"
            aria-hidden="true"
          />
        </Item.Media>
        <Item.Content>
          <Item.Title>From GitHub</Item.Title>
          <Item.Description>Import a repository and deploy it on every push.</Item.Description>
        </Item.Content>
        <Item.Actions>
          <Button
            label="Import"
            variant="primary"
            size="medium"
            @click="(event: MouseEvent) => emit('import', event)"
          />
        </Item.Actions>
      </Item>
      <Item>
        <Item.Media type="icon">
          <i
            class="az az-code text-body-lg leading-none text-(--text-default)"
            aria-hidden="true"
          />
        </Item.Media>
        <Item.Content>
          <Item.Title>Via CLI</Item.Title>
          <Item.Description>Run azion deploy and ship the branch you are on.</Item.Description>
        </Item.Content>
        <div class="flex basis-full md:basis-auto md:max-w-(--container-3xs) md:flex-1 justify-end">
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
      <Item>
        <Item.Media type="icon">
          <i
            class="az az-globe text-body-lg leading-none text-(--text-default)"
            aria-hidden="true"
          />
        </Item.Media>
        <Item.Content>
          <Item.Title>From scratch</Item.Title>
          <Item.Description>Point a domain at a service you already run.</Item.Description>
        </Item.Content>
        <Item.Actions>
          <Button
            label="Create"
            variant="outline"
            size="medium"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </Item.Actions>
      </Item>
    </Item.List>
  </div>
</template>
