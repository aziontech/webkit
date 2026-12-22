<script setup>
  import Avatar from '@aziontech/ui/avatar'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import ThemeSwitcher from '@aziontech/ui/theme-switcher'
  import { ref } from 'vue'

  const theme = ref('system')
</script>

<template>
  <DropdownMenu align="end">
    <DropdownMenu.Trigger>
      <Avatar
        label="Jane Doe"
        aria-label="Account menu"
      />
    </DropdownMenu.Trigger>

    <DropdownMenu.Group>
      <template #header>
        <div class="flex min-w-0 flex-col">
          <span class="truncate text-label-md text-(--text-default)">Jane Doe</span>
          <span class="truncate text-body-xs text-(--text-muted)">jane.doe@example.com</span>
        </div>
      </template>
    </DropdownMenu.Group>

    <DropdownMenu.Group>
      <DropdownMenu.Item
        value="profile"
        label="Profile"
      />
      <DropdownMenu.Item
        value="settings"
        label="Account settings"
      />
      <div
        class="flex h-(--height-row-md) min-h-(--height-row-md) items-center gap-(--spacing-xs) px-(--spacing-sm)"
      >
        <span class="flex-1 truncate text-start text-label-sm text-(--text-default)">Theme</span>
        <ThemeSwitcher
          v-model="theme"
          size="small"
          aria-label="Theme"
          @keydown.left.right.up.down.home.end.enter.space.stop
        />
      </div>
    </DropdownMenu.Group>

    <DropdownMenu.Group>
      <DropdownMenu.Item
        value="logout"
        label="Log out"
      >
        <template #trailing>
          <i
            class="az az-log-out"
            aria-hidden="true"
          />
        </template>
      </DropdownMenu.Item>
    </DropdownMenu.Group>
  </DropdownMenu>
</template>
