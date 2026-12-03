<script setup>
  import ArchitectureMap from '@aziontech/ui/architecture-map'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import { ref } from 'vue'

  const groups = [
    { id: 'internet', title: 'From the internet', type: 'internet' },
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'cloud', title: 'Google Cloud', icon: 'az-color az-google-cloud' }
  ]

  const nodes = ref([
    { id: 'users', title: 'Customers', type: 'user', group: 'internet' },
    { id: 'waf', title: 'WAF', icon: 'az az-waf', group: 'azion' },
    { id: 'connectors', title: 'Connectors', icon: 'az az-connectors', group: 'azion' },
    { id: 'store', title: 'Store', type: 'container', group: 'cloud' }
  ])

  const edges = ref([
    { from: 'users', to: 'waf' },
    { from: 'waf', to: 'connectors' },
    { from: 'connectors', to: 'store' }
  ])

  const choices = [
    { value: 'database', label: 'Database', icon: 'az az-database' },
    { value: 'cache', label: 'Cache', icon: 'az az-database-zap' },
    { value: 'storage', label: 'Storage', icon: 'az az-inbox' },
    { value: 'queue', label: 'Queue', icon: 'az az-list-ordered' }
  ]

  const note = ref('')
  let added = 0

  const isGroup = (item) => groups.some((group) => group.id === item.id)

  const onAdd = (item, type) => {
    added += 1
    const choice = choices.find((entry) => entry.value === type)
    const id = `${type}-${added}`
    const group = isGroup(item) ? item.id : item.group
    nodes.value = [...nodes.value, { id, title: `New ${choice.label.toLowerCase()}`, type, group }]
    if (!isGroup(item)) edges.value = [...edges.value, { from: item.id, to: id }]
    note.value = `${choice.label} added below ${item.title}.`
  }
</script>

<template>
  <div class="flex flex-col gap-(--spacing-sm)">
    <ArchitectureMap
      :nodes="nodes"
      :groups="groups"
      :edges="edges"
      aria-label="Store architecture you can extend"
    >
      <template #actions="{ item }">
        <DropdownMenu
          v-if="item.id === 'store' || item.id === 'cloud'"
          :items="choices"
          @select="(event, value) => onAdd(item, value)"
        >
          <DropdownMenu.Trigger>
            <IconButton
              icon="az az-plus"
              variant="ghost"
              size="small"
              :aria-label="`Add a resource below ${item.title}`"
            />
          </DropdownMenu.Trigger>
        </DropdownMenu>
      </template>
    </ArchitectureMap>
    <p
      role="status"
      class="px-(--spacing-md) text-body-sm text-(--text-muted)"
    >
      {{ note }}
    </p>
  </div>
</template>
