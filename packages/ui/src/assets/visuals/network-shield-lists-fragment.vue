<script setup lang="ts">
  import { computed } from 'vue'

  import ElevatorList, {
    type ConsoleMockupElevatorListRow
  } from '../../components/content/console-mockup/parts/elevator-list.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'NetworkShieldListsFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the elevator runs only while it is. */
    hovered?: boolean
  }

  withDefaults(defineProps<Props>(), { active: true, hover: false })

  const ENTRIES = computed(() => [
    { name: 'qa-p-nl-ip', id: '56585', type: 'IP/CIDR' },
    { name: 'qa-nl-countries', id: '56398', type: t('consoleMockup.countries') },
    { name: 'qa-rt-nl-draft', id: '56530', type: 'IP/CIDR' },
    { name: 'qa-nl-syntax', id: '56410', type: 'IP/CIDR' },
    { name: 'qa-qb-nl-ctry', id: '56786', type: t('consoleMockup.countries') },
    { name: 'qa-nl-ipcidr', id: '56396', type: 'IP/CIDR' },
    { name: 'qa-qd-nl', id: '56778', type: 'IP/CIDR' },
    { name: 'qa-ld-nl', id: '56726', type: 'IP/CIDR' }
  ])

  const ROWS = computed<ConsoleMockupElevatorListRow[]>(() =>
    ENTRIES.value.map((entry) => ({
      title: entry.name,
      description: entry.id,
      tags: [{ label: entry.type, severity: 'neutral' }]
    }))
  )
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
