<script setup>
  import SidebarMenuBack from '@aziontech/ui/sidebar-menu-back'
  import SidebarMenuFilter from '@aziontech/ui/sidebar-menu-filter'
  import SidebarMenuRoot from '@aziontech/ui/sidebar-menu-root'
  import { ref } from 'vue'

  const leaf = (section, label) => ({
    id: `${section}/${label.toLowerCase().replace(/ /g, '-')}`,
    label,
    href: `/${section}/${label.toLowerCase().replace(/ /g, '-')}`
  })

  const components = [
    'Accordion',
    'Alert',
    'Avatar',
    'Badge',
    'Breadcrumb',
    'Button',
    'Card',
    'Checkbox',
    'Chip',
    'Code Block',
    'Combobox',
    'Date Picker',
    'Dialog',
    'Drawer',
    'Dropdown Menu',
    'Empty State',
    'Field',
    'Icon Button',
    'Input',
    'Pagination',
    'Popover',
    'Select',
    'Switch',
    'Table',
    'Tabs',
    'Tooltip'
  ].map((label) => leaf('components', label))

  const groups = [
    {
      items: [
        {
          id: 'components',
          label: 'Components',
          type: 'drill',
          groups: [{ items: components }]
        },
        {
          id: 'blocks',
          label: 'Blocks',
          type: 'drill',
          groups: [
            { items: ['Account Billing', 'Create Hub', 'View Table'].map((l) => leaf('blocks', l)) }
          ]
        },
        {
          id: 'patterns',
          label: 'Patterns',
          type: 'drill',
          groups: [{ items: ['Empty States', 'Forms', 'Tables'].map((l) => leaf('patterns', l)) }]
        }
      ]
    }
  ]

  const path = ref(['components'])
</script>

<template>
  <div class="h-[480px] w-[264px] overflow-y-auto p-(--spacing-2xs)">
    <SidebarMenuRoot
      v-model:path="path"
      :groups="groups"
      aria-label="Documentation"
    >
      <SidebarMenuBack label="Docs" />
      <SidebarMenuFilter />
    </SidebarMenuRoot>
  </div>
</template>
