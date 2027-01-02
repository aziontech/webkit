<script setup>
  import SidebarMenuGroup from '@aziontech/ui/sidebar-menu-group'
  import SidebarMenuItem from '@aziontech/ui/sidebar-menu-item'
  import SidebarMenuRoot from '@aziontech/ui/sidebar-menu-root'
  import SidebarMenuSub from '@aziontech/ui/sidebar-menu-sub'
  import SidebarMenuSubContent from '@aziontech/ui/sidebar-menu-sub-content'
  import SidebarMenuSubTrigger from '@aziontech/ui/sidebar-menu-sub-trigger'
</script>

<template>
  <div class="w-[264px] overflow-hidden p-(--spacing-2xs)">
    <SidebarMenuRoot aria-label="Console navigation">
      <SidebarMenuGroup label="Build">
        <SidebarMenuItem
          label="Applications"
          icon="az az-applications"
          href="/applications"
        />
        <SidebarMenuItem
          label="Functions"
          icon="az az-functions"
          href="/functions"
        />
      </SidebarMenuGroup>
      <SidebarMenuGroup label="Observe">
        <SidebarMenuItem
          label="Real-Time Metrics"
          icon="az az-real-time-metrics"
          href="/real-time-metrics"
        />
        <SidebarMenuItem
          label="Real-Time Purge"
          icon="az az-real-time-purge"
          disabled
        />
        <SidebarMenuSub>
          <SidebarMenuSubTrigger
            label="Data Stream"
            type="inline"
            disabled
          />
          <SidebarMenuSubContent>
            <SidebarMenuItem
              label="Streams"
              href="/data-stream/streams"
            />
            <SidebarMenuItem
              label="Connectors"
              href="/data-stream/connectors"
            />
          </SidebarMenuSubContent>
        </SidebarMenuSub>
      </SidebarMenuGroup>
    </SidebarMenuRoot>
  </div>
</template>
