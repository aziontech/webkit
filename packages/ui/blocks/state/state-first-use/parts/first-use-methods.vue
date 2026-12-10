<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import Input from '@aziontech/ui/input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import Item from '@aziontech/ui/item'
  import { computed } from 'vue'

  import { FIRST_USE_COPY, type FirstUseCopy } from '../first-use-copy'
  import type { FirstUseMethod } from '../state-first-use.vue'

  export interface FirstUseMethodsProps {
    /** The command the Via CLI row shows and copies. */
    command: string
    /** The ways to create the first resource, in order; the first one that has a button takes the primary. */
    methods: FirstUseMethod[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FirstUseCopy>
  }

  const props = withDefaults(defineProps<FirstUseMethodsProps>(), {
    labels: () => ({})
  })

  const primary = computed(() => props.methods.find((method) => method !== 'cli'))

  const emit = defineEmits<{
    import: [event: MouseEvent]
    create: [event: MouseEvent]
  }>()

  const copy = computed<FirstUseCopy>(() => ({ ...FIRST_USE_COPY, ...props.labels }))
</script>

<template>
  <div class="border-t border-(--border-muted)">
    <Item.List>
      <Item v-if="methods.includes('github')">
        <Item.Media type="icon">
          <i
            class="az az-github text-body-lg leading-none text-(--text-default)"
            aria-hidden="true"
          />
        </Item.Media>
        <Item.Content>
          <Item.Title>{{ copy.githubTitle }}</Item.Title>
          <Item.Description>{{ copy.githubDescription }}</Item.Description>
        </Item.Content>
        <Item.Actions>
          <Button
            :label="copy.import"
            :variant="primary === 'github' ? 'primary' : 'outline'"
            size="medium"
            @click="(event: MouseEvent) => emit('import', event)"
          />
        </Item.Actions>
      </Item>
      <Item
        key="item-2"
        v-if="methods.includes('cli')"
      >
        <Item.Media type="icon">
          <i
            class="az az-code text-body-lg leading-none text-(--text-default)"
            aria-hidden="true"
          />
        </Item.Media>
        <Item.Content>
          <Item.Title>{{ copy.cliTitle }}</Item.Title>
          <Item.Description>{{ copy.cliDescription }}</Item.Description>
        </Item.Content>
        <div class="flex basis-full md:basis-auto md:max-w-(--container-3xs) md:flex-1 justify-end">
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
      <Item
        key="item-3"
        v-if="methods.includes('scratch')"
      >
        <Item.Media type="icon">
          <i
            class="az az-globe text-body-lg leading-none text-(--text-default)"
            aria-hidden="true"
          />
        </Item.Media>
        <Item.Content>
          <Item.Title>{{ copy.scratchTitle }}</Item.Title>
          <Item.Description>{{ copy.scratchDescription }}</Item.Description>
        </Item.Content>
        <Item.Actions>
          <Button
            :label="copy.create"
            :variant="primary === 'scratch' ? 'primary' : 'outline'"
            size="medium"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </Item.Actions>
      </Item>
    </Item.List>
  </div>
</template>
