<script setup>
  import SidebarMenuGroup from '@aziontech/ui/sidebar-menu-group'
  import SidebarMenuItem from '@aziontech/ui/sidebar-menu-item'
  import SidebarMenuRoot from '@aziontech/ui/sidebar-menu-root'
</script>

<template>
  <div class="w-[264px] overflow-hidden p-(--spacing-2xs)">
    <SidebarMenuRoot aria-label="Console navigation">
      <SidebarMenuGroup>
        <SidebarMenuItem
          label="Overview"
          icon="az az-home"
          href="/"
          active
        />
        <SidebarMenuItem
          label="Workloads"
          icon="az az-workloads"
          href="/workloads"
        />
      </SidebarMenuGroup>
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
        <SidebarMenuItem
          label="Variables"
          icon="az az-variables"
          href="/variables"
        />
        <SidebarMenuItem
          label="Connectors"
          icon="az az-connectors"
          href="/connectors"
        />
      </SidebarMenuGroup>
      <SidebarMenuGroup label="Secure">
        <SidebarMenuItem
          label="Firewall"
          icon="az az-firewall"
          href="/firewall"
        />
        <SidebarMenuItem
          label="Edge DNS"
          icon="az az-edge-dns"
          href="/edge-dns"
        />
        <SidebarMenuItem
          label="WAF Rules"
          icon="az az-waf"
          href="/waf-rules"
        />
      </SidebarMenuGroup>
      <SidebarMenuGroup label="Store">
        <SidebarMenuItem
          label="Object Storage"
          icon="az az-object-storage"
          href="/object-storage"
        />
        <SidebarMenuItem
          label="SQL Database"
          icon="az az-sql-database"
          href="/sql-database"
          tag-value="Preview"
        />
      </SidebarMenuGroup>
      <SidebarMenuGroup label="Observe">
        <SidebarMenuItem
          label="Real-Time Metrics"
          icon="az az-real-time-metrics"
          href="/real-time-metrics"
        />
        <SidebarMenuItem
          label="Real-Time Events"
          icon="az az-real-time-events"
          href="/real-time-events"
        />
        <SidebarMenuItem
          label="Data Stream"
          icon="az az-data-stream"
          href="/data-stream"
        />
      </SidebarMenuGroup>
    </SidebarMenuRoot>
  </div>
</template>
