<script setup>
  import Button from '@aziontech/ui/button'
  import CommandInput from '@aziontech/ui/command-input'
  import CommandList from '@aziontech/ui/command-list'
  import CommandRoot from '@aziontech/ui/command-root'
  import { ref } from 'vue'

  const open = ref(false)
  const selected = ref('')

  const items = [
    { value: 'deploy', label: 'Deploy project', group: 'Actions', shortcut: 'meta+d' },
    { value: 'new-app', label: 'Create application', group: 'Actions' },
    {
      value: 'purge',
      label: 'Purge cache',
      group: 'Actions',
      disabled: true,
      disabledReason: 'Only owners can purge the cache.'
    },
    {
      value: 'settings',
      label: 'Go to settings',
      group: 'Navigation',
      description: 'Profile, team and security',
      keywords: ['preferences']
    },
    {
      value: 'billing',
      label: 'Go to billing',
      group: 'Navigation',
      description: 'Plan, payment method and invoices',
      keywords: ['invoices']
    }
  ]
</script>

<template>
  <div class="flex items-center gap-(--spacing-sm)">
    <Button
      label="Open palette from data"
      variant="primary"
      @click="open = true"
    />
    <span
      v-if="selected"
      class="text-body-sm text-(--text-muted)"
      >Selected: {{ selected }}</span
    >
  </div>

  <CommandRoot
    v-model:open="open"
    shortcut=""
    :items="items"
    @select="(event, value) => (selected = value)"
  >
    <CommandInput placeholder="Search commands…" />
    <CommandList />
  </CommandRoot>
</template>
