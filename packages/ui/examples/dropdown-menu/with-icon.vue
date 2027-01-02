<script setup>
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
</script>

<template>
  <DropdownMenu>
    <DropdownMenu.Trigger>
      <IconButton
        variant="outline"
        icon="az az-user"
        aria-label="Account menu"
      />
    </DropdownMenu.Trigger>
    <DropdownMenu.Group>
      <DropdownMenu.Item value="profile">
        <template #leading>
          <i
            class="az az-user"
            aria-hidden="true"
          />
        </template>
        Profile
      </DropdownMenu.Item>
      <DropdownMenu.Item value="settings">
        <template #leading>
          <i
            class="az az-settings"
            aria-hidden="true"
          />
        </template>
        Settings
      </DropdownMenu.Item>
      <DropdownMenu.Item value="sign-out">
        <template #leading>
          <i
            class="az az-log-out"
            aria-hidden="true"
          />
        </template>
        Sign out
      </DropdownMenu.Item>
    </DropdownMenu.Group>
  </DropdownMenu>
</template>
