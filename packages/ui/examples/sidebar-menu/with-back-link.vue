<script setup>
  import SidebarMenuBack from '@aziontech/ui/sidebar-menu-back'
  import SidebarMenuGroup from '@aziontech/ui/sidebar-menu-group'
  import SidebarMenuItem from '@aziontech/ui/sidebar-menu-item'
  import SidebarMenuRoot from '@aziontech/ui/sidebar-menu-root'
</script>

<template>
  <div class="w-[264px] overflow-hidden p-(--spacing-2xs)">
    <SidebarMenuRoot aria-label="Documentation navigation">
      <SidebarMenuBack
        href="/docs"
        label="Documentation"
      />
      <SidebarMenuGroup label="Actions">
        <SidebarMenuItem
          label="Button"
          href="/docs/components/button"
          active
        />
        <SidebarMenuItem
          label="Icon Button"
          href="/docs/components/icon-button"
        />
        <SidebarMenuItem
          label="Split Button"
          href="/docs/components/split-button"
        />
      </SidebarMenuGroup>
      <SidebarMenuGroup label="Overlays">
        <SidebarMenuItem
          label="Dialog"
          href="/docs/components/dialog"
        />
        <SidebarMenuItem
          label="Drawer"
          href="/docs/components/drawer"
        />
        <SidebarMenuItem
          label="Popover"
          href="/docs/components/popover"
        />
      </SidebarMenuGroup>
    </SidebarMenuRoot>
  </div>
</template>
