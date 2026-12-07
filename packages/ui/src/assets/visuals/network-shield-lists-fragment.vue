<script setup lang="ts">
  import ElevatorList, {
    type ConsoleMockupElevatorListRow
  } from '../../components/content/console-mockup/parts/elevator-list.vue'

  defineOptions({ name: 'NetworkShieldListsFragment' })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the elevator runs only while it is. */
    hovered?: boolean
  }

  withDefaults(defineProps<Props>(), { active: true, hover: false })

  const ENTRIES = [
    { name: 'qa-p-nl-ip', id: '56585', type: 'IP/CIDR' },
    { name: 'qa-nl-countries', id: '56398', type: 'Countries' },
    { name: 'qa-rt-nl-draft', id: '56530', type: 'IP/CIDR' },
    { name: 'qa-nl-syntax', id: '56410', type: 'IP/CIDR' },
    { name: 'qa-qb-nl-ctry', id: '56786', type: 'Countries' },
    { name: 'qa-nl-ipcidr', id: '56396', type: 'IP/CIDR' },
    { name: 'qa-qd-nl', id: '56778', type: 'IP/CIDR' },
    { name: 'qa-ld-nl', id: '56726', type: 'IP/CIDR' }
  ]

  const ROWS: ConsoleMockupElevatorListRow[] = ENTRIES.map((entry) => ({
    title: entry.name,
    description: entry.id,
    tags: [{ label: entry.type, severity: 'neutral' }]
  }))
</script>

<template>
  <ElevatorList
    :rows="ROWS"
    icon="az-network-lists"
    :active="active"
    :running="hovered"
    :mobile-width="360"
  />
</template>
