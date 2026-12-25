<script setup>
  import Avatar from '@aziontech/ui/avatar'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import StatusIndicator from '@aziontech/ui/status-indicator'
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
          <div
            class="mt-(--spacing-xs) flex min-w-0 items-center gap-(--spacing-xs) text-label-sm text-(--text-default)"
          >
            <i
              class="az az-folder shrink-0 text-(--text-muted)"
              aria-hidden="true"
            />
            <span class="min-w-0 truncate">production</span>
            <span
              class="inline-flex min-w-0 shrink-0 items-center rounded-(--shape-control) border border-(--border-default) px-(--spacing-2xs) text-label-sm text-(--text-muted)"
            >
              Acme
            </span>
          </div>
        </div>
      </template>
    </DropdownMenu.Group>

    <DropdownMenu.Group>
      <DropdownMenu.Item
        value="switch-account"
        label="Switch account"
        command="mod+O"
      >
        <template #leading>
          <i
            class="az az-arrow-right-left"
            aria-hidden="true"
          />
        </template>
      </DropdownMenu.Item>
    </DropdownMenu.Group>

    <DropdownMenu.Group>
      <DropdownMenu.Item
        value="profile"
        label="Profile"
      />
      <DropdownMenu.Item
        value="tokens"
        label="Personal tokens"
      />
      <DropdownMenu.Item
        value="billing"
        label="Billing"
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
        value="docs"
        label="Docs"
        href="https://example.com/docs"
      >
        <template #trailing>
          <i
            class="az az-book"
            aria-hidden="true"
          />
        </template>
      </DropdownMenu.Item>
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

    <DropdownMenu.Group>
      <DropdownMenu.Item
        value="upgrade"
        label="Upgrade to Pro"
      >
        <template #trailing>
          <i
            class="az az-sparkles"
            aria-hidden="true"
          />
        </template>
      </DropdownMenu.Item>
      <div class="flex justify-center px-(--spacing-xs) py-(--spacing-2xs)">
        <StatusIndicator
          severity="success"
          label="All systems normal"
        />
      </div>
    </DropdownMenu.Group>
  </DropdownMenu>
</template>
