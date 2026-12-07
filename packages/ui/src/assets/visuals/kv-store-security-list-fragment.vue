<script setup lang="ts">
  import ElevatorList, {
    type ConsoleMockupElevatorListRow
  } from '../../components/content/console-mockup/parts/elevator-list.vue'

  defineOptions({ name: 'KvStoreSecurityListFragment' })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the elevator runs only while it is. */
    hovered?: boolean
  }

  withDefaults(defineProps<Props>(), { active: true, hover: false })

  const ENTRIES = [
    { key: 'ip:203.0.113.24', type: 'String', expiration: 'EX 86400' },
    { key: 'ip:198.51.100.7', type: 'String', expiration: 'EX 86400' },
    { key: 'asn:64500', type: 'JSON', expiration: 'No expiration' },
    { key: 'ua:sqlmap/1.7', type: 'String', expiration: 'No expiration' },
    { key: 'ip:192.0.2.181', type: 'String', expiration: 'EX 3600' },
    { key: 'sig:cve-2024-3400', type: 'JSON', expiration: 'No expiration' },
    { key: 'ip:203.0.113.90', type: 'String', expiration: 'EX 86400' },
    { key: 'token:revoked:4f1c', type: 'JSON', expiration: 'EX 3600' }
  ]

  const ROWS: ConsoleMockupElevatorListRow[] = ENTRIES.map((entry) => ({
    title: entry.key,
    tags: [
      { label: entry.type, severity: 'neutral' },
      {
        label: entry.expiration,
        severity: entry.expiration === 'No expiration' ? 'neutral' : 'warning'
      }
    ]
  }))
</script>

<template>
  <ElevatorList
    :rows="ROWS"
    icon="az-key"
    :active="active"
    :running="hovered"
  />
</template>
