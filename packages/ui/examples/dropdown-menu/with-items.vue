<script setup>
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import { ref } from 'vue'

  const items = [
    { value: 'profile', label: 'Profile', icon: 'az az-user', group: 'Account', command: 'mod+P' },
    { value: 'settings', label: 'Settings', icon: 'az az-settings', group: 'Account' },
    {
      value: 'billing',
      label: 'Billing',
      icon: 'az az-credit-card',
      group: 'Account',
      disabled: true,
      disabledReason: 'Only owners can see billing.'
    },
    { value: 'invite', label: 'Invite members', icon: 'az az-user-plus', group: 'Workspace' },
    { value: 'logs', label: 'Audit log', icon: 'az az-file', group: 'Workspace' }
  ]

  const last = ref('')

  const onSelect = (event, value) => {
    last.value = String(value)
  }
</script>

<template>
  <div class="flex items-center gap-(--spacing-md)">
    <DropdownMenu
      :items="items"
      @select="onSelect"
    >
      <DropdownMenu.Trigger>
        <Button variant="secondary">Account</Button>
      </DropdownMenu.Trigger>
    </DropdownMenu>
    <p class="text-body-sm text-(--text-muted)">
      {{ last ? `Selected: ${last}` : 'Nothing selected' }}
    </p>
  </div>
</template>
