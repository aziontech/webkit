<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import AppHeaderAccount from '@aziontech/ui/app-header-account'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'

  const breadcrumb = [{ label: 'Services', href: '/services' }, { label: 'Create service' }]

  const account = { name: 'Amy Chen', email: 'amy.chen@example.com' }
</script>

<template>
  <AppHeader aria-label="Console">
    <AppHeader.Start>
      <Tooltip
        content="Back to services"
        side="bottom"
      >
        <IconButton
          icon="az az-chevron-left"
          aria-label="Back to services"
          variant="outline"
          size="small"
          href="/services"
        />
      </Tooltip>
      <AppHeader.Brand
        href="/home"
        aria-label="Azion home"
      >
        <Brand
          variant="default"
          size="small"
        />
      </AppHeader.Brand>
      <Breadcrumb :items="breadcrumb" />
    </AppHeader.Start>
    <AppHeader.Center />
    <AppHeader.End>
      <DropdownMenu
        side="bottom"
        align="end"
      >
        <DropdownMenu.Trigger>
          <AppHeaderAccount
            :name="account.name"
            aria-label="Account menu"
          />
        </DropdownMenu.Trigger>
        <DropdownMenu.Group>
          <template #header>
            <div class="flex min-w-0 flex-col">
              <span class="truncate text-label-md text-(--text-default)">{{ account.name }}</span>
              <span class="truncate text-body-xs text-(--text-muted)">{{ account.email }}</span>
            </div>
          </template>
          <DropdownMenu.Item
            value="settings"
            label="Account settings"
          >
            <template #trailing>
              <i
                class="az az-settings"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
        <DropdownMenu.Group>
          <DropdownMenu.Item
            value="docs"
            label="Docs"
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
                class="az az-log-out rtl:-scale-x-100"
                aria-hidden="true"
              />
            </template>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
      </DropdownMenu>
    </AppHeader.End>
  </AppHeader>
</template>
