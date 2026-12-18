<script setup>
  import Button from '@aziontech/ui/button'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import DropdownMenuRoot from '@aziontech/ui/dropdown-menu-root'
  import DropdownMenuTrigger from '@aziontech/ui/dropdown-menu-trigger'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger>
      <IconButton
        variant="outline"
        icon="az az-plus"
        aria-label="Open menu"
      />
    </DropdownMenuTrigger>

    <template #header>
      <Input
        size="small"
        placeholder="Search"
        aria-label="Search options"
      >
        <template #leading>
          <i
            class="az az-search"
            aria-hidden="true"
          />
        </template>
      </Input>
    </template>

    <DropdownMenuGroup label="Suggestions">
      <DropdownMenuItem
        value="profile"
        label="Profile"
      />
      <DropdownMenuItem
        value="settings"
        label="Settings"
      />
      <DropdownMenuItem
        value="billing"
        label="Billing"
      />
    </DropdownMenuGroup>

    <template #footer>
      <Button
        variant="ghost"
        size="small"
        label="View all"
        class="w-full"
      />
    </template>
  </DropdownMenuRoot>
</template>
