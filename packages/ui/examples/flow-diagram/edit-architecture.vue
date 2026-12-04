<script setup>
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'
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
    { id: 'store', title: 'Store', type: 'container', group: 'cloud' },
    { id: 'orders', title: 'Orders', type: 'database', group: 'cloud' }
  ])

  const edges = ref([
    { from: 'users', to: 'waf' },
    { from: 'waf', to: 'connectors' },
    { from: 'connectors', to: 'store' },
    { from: 'store', to: 'orders' }
  ])

  const choices = [
    { value: 'database', label: 'Database', icon: 'az az-database' },
    { value: 'cache', label: 'Cache', icon: 'az az-database-zap' },
    { value: 'storage', label: 'Storage', icon: 'az az-inbox' },
    { value: 'queue', label: 'Queue', icon: 'az az-list-ordered' }
  ]

  const fixed = ['users', 'waf', 'connectors', 'store']
  const note = ref('')
  let added = 0

  const add = (title, type, group, from) => {
    added += 1
    const choice = choices.find((entry) => entry.value === type)
    const id = `${type}-${added}`
    const name = `New ${choice.label.toLowerCase()}`
    nodes.value = [...nodes.value, { id, title: name, type, group, badge: 'New', dashed: true }]
    if (from) edges.value = [...edges.value, { from, to: id }]
    note.value = `${choice.label} added below ${title}. It stays dashed until you deploy.`
  }

  const remove = (node) => {
    nodes.value = nodes.value.filter((entry) => entry.id !== node.id)
    edges.value = edges.value.filter((edge) => edge.from !== node.id && edge.to !== node.id)
    note.value = `${node.title} removed.`
  }
</script>

<template>
  <div class="flex flex-col gap-(--spacing-sm)">
    <FlowDiagram
      movable
      show-controls
      :nodes="nodes"
      :groups="groups"
      :edges="edges"
      aria-label="Store architecture you can change"
    >
      <template #actions="{ node }">
        <DropdownMenu
          v-if="node.id === 'store'"
          :items="choices"
          @select="(event, value) => add(node.title, value, node.group, node.id)"
        >
          <DropdownMenu.Trigger>
            <IconButton
              icon="az az-plus"
              variant="ghost"
              size="small"
              :aria-label="`Add a resource below ${node.title}`"
            />
          </DropdownMenu.Trigger>
        </DropdownMenu>
        <IconButton
          v-if="!fixed.includes(node.id)"
          icon="az az-trash"
          variant="ghost"
          size="small"
          :aria-label="`Remove ${node.title}`"
          @click="remove(node)"
        />
      </template>
      <template #group-actions="{ group }">
        <DropdownMenu
          v-if="group.id === 'cloud'"
          :items="choices"
          @select="(event, value) => add(group.title, value, group.id, '')"
        >
          <DropdownMenu.Trigger>
            <IconButton
              icon="az az-plus"
              variant="ghost"
              size="small"
              :aria-label="`Add a resource inside ${group.title}`"
            />
          </DropdownMenu.Trigger>
        </DropdownMenu>
      </template>
    </FlowDiagram>
    <p
      role="status"
      class="m-0 px-(--spacing-md) text-body-sm text-(--text-muted)"
    >
      {{ note }}
    </p>
  </div>
</template>
