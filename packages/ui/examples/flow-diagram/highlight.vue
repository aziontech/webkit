<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed, ref } from 'vue'

  const groups = [
    { id: 'azion', title: 'Azion', type: 'azion' },
    { id: 'cloud', title: 'Amazon Web Services', icon: 'az-color az-amazon-web-services' }
  ]

  const nodes = [
    { id: 'users', title: 'Customers', type: 'user' },
    { id: 'bots', title: 'Bots', type: 'bot', status: 'Blocked', severity: 'success' },
    { id: 'firewall', title: 'Firewall', icon: 'az az-firewall', group: 'azion' },
    {
      id: 'cache',
      title: 'Cache',
      icon: 'az az-cache',
      group: 'azion',
      badge: 'Recommended',
      dashed: true,
      description: 'Not turned on yet'
    },
    { id: 'api', title: 'Orders API', type: 'api', group: 'cloud' },
    {
      id: 'db',
      title: 'Orders',
      type: 'database',
      group: 'cloud',
      status: 'Exposed',
      severity: 'danger'
    }
  ]

  const edges = [
    { from: 'users', to: 'firewall', step: 1 },
    { from: 'bots', to: 'firewall', label: 'blocked', severity: 'success' },
    { from: 'firewall', to: 'cache', step: 2, dashed: true },
    { from: 'firewall', to: 'api' },
    { from: 'cache', to: 'api', dashed: true },
    { from: 'api', to: 'db', step: 3, severity: 'danger', label: 'no TLS' }
  ]

  const view = ref('risk')
  const views = [
    { value: 'none', label: 'Everything' },
    { value: 'risk', label: 'Path to the risk' },
    { value: 'plan', label: 'Recommended change' }
  ]
  const highlighted = computed(
    () =>
      ({ none: [], risk: ['users', 'firewall', 'api', 'db'], plan: ['firewall', 'cache'] })[
        view.value
      ]
  )
</script>

<template>
  <div class="flex flex-col gap-(--spacing-sm)">
    <ToggleGroup
      v-model="view"
      :options="views"
      aria-label="What to highlight"
      class="self-start"
    />
    <FlowDiagram
      movable
      show-controls
      :nodes="nodes"
      :groups="groups"
      :edges="edges"
      :highlighted-keys="highlighted"
      aria-label="Architecture with highlights"
    />
  </div>
</template>
