<script setup>
  import SidebarMenuRoot from '@aziontech/ui/sidebar-menu-root'
  import { computed, ref } from 'vue'

  const groups = [
    {
      label: 'Build',
      items: [
        {
          id: 'applications',
          label: 'Applications',
          icon: 'az az-applications',
          href: '/applications'
        },
        { id: 'functions', label: 'Functions', icon: 'az az-functions', href: '/functions' },
        { id: 'variables', label: 'Variables', icon: 'az az-variables', href: '/variables' }
      ]
    },
    {
      label: 'Secure',
      items: [
        { id: 'firewall', label: 'Firewall', icon: 'az az-firewall', href: '/firewall' },
        { id: 'edge-dns', label: 'Edge DNS', icon: 'az az-edge-dns', href: '/edge-dns' },
        {
          id: 'certificate-manager',
          label: 'Certificate Manager',
          icon: 'az az-certificate-manager',
          href: '/certificate-manager'
        }
      ]
    },
    {
      label: 'Store',
      items: [
        {
          id: 'object-storage',
          label: 'Object Storage',
          icon: 'az az-object-storage',
          href: '/object-storage'
        },
        {
          id: 'sql-database',
          label: 'SQL Database',
          icon: 'az az-sql-database',
          href: '/sql-database'
        }
      ]
    }
  ]

  const routePath = ref('/applications')

  const activeKey = computed(
    () =>
      groups.flatMap((group) => group.items).find((node) => node.href === routePath.value)?.id ?? ''
  )

  const push = (href) => {
    routePath.value = href
  }

  const navigate = (event, node) => {
    if (!node.href || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    push(node.href)
  }
</script>

<template>
  <div class="flex w-[264px] flex-col gap-(--spacing-sm)">
    <SidebarMenuRoot
      :groups="groups"
      :active-key="activeKey"
      aria-label="Console navigation"
      @navigate="navigate"
    />
    <p
      class="px-(--spacing-sm) text-body-sm text-(--text-muted)"
      data-testid="client-routing-path"
    >
      Route: {{ routePath }}
    </p>
  </div>
</template>
