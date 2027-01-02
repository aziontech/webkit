<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'
  import { ref, watch } from 'vue'

  const STORAGE_KEY = 'acme-store-diagram-positions'

  const nodes = [
    { id: 'users', title: 'Customers', type: 'user', description: 'Web and mobile' },
    { id: 'waf', title: 'WAF', icon: 'az az-waf', description: 'Filters requests' },
    { id: 'functions', title: 'Functions', icon: 'az az-functions', description: 'Run your code' },
    { id: 'storage', title: 'site-assets', type: 'storage', description: 'Images and scripts' },
    { id: 'origin', title: 'acme-store', type: 'server', description: 'Orders API' }
  ]

  const edges = [
    { from: 'users', to: 'waf' },
    { from: 'waf', to: 'functions' },
    { from: 'functions', to: 'storage' },
    { from: 'functions', to: 'origin', label: 'API' }
  ]

  const read = () => {
    try {
      return JSON.parse(globalThis.localStorage?.getItem(STORAGE_KEY) ?? '{}')
    } catch {
      return {}
    }
  }

  const positions = ref(read())

  watch(positions, (value) => {
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(value))
    } catch {
      return
    }
  })
</script>

<template>
  <FlowDiagram
    v-model:positions="positions"
    :nodes="nodes"
    :edges="edges"
    movable
    show-controls
    aria-label="Acme store architecture"
  />
</template>
