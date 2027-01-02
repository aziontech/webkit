<script setup lang="ts">
  import { computed } from 'vue'

  import ElevatorList, {
    type ConsoleMockupElevatorListRow
  } from '../../components/content/console-mockup/parts/elevator-list.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'KvStoreSecurityListFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the elevator runs only while it is. */
    hovered?: boolean
  }

  withDefaults(defineProps<Props>(), { active: true, hover: false })

  const ENTRIES = computed(() => [
    { key: 'ip:203.0.113.24', type: t('consoleMockup.string'), expiration: 'EX 86400' },
    { key: 'ip:198.51.100.7', type: t('consoleMockup.string'), expiration: 'EX 86400' },
    { key: 'asn:64500', type: 'JSON', expiration: t('consoleMockup.noExpiration') },
    {
      key: 'ua:sqlmap/1.7',
      type: t('consoleMockup.string'),
      expiration: t('consoleMockup.noExpiration')
    },
    { key: 'ip:192.0.2.181', type: t('consoleMockup.string'), expiration: 'EX 3600' },
    { key: 'sig:cve-2024-3400', type: 'JSON', expiration: t('consoleMockup.noExpiration') },
    { key: 'ip:203.0.113.90', type: t('consoleMockup.string'), expiration: 'EX 86400' },
    { key: 'token:revoked:4f1c', type: 'JSON', expiration: 'EX 3600' }
  ])

  const ROWS = computed<ConsoleMockupElevatorListRow[]>(() =>
    ENTRIES.value.map((entry) => ({
      title: entry.key,
      tags: [
        { label: entry.type, severity: 'neutral' },
        {
          label: entry.expiration,
          severity: entry.expiration === t('consoleMockup.noExpiration') ? 'neutral' : 'warning'
        }
      ]
    }))
  )
</script>

<template>
  <ElevatorList
    :rows="ROWS"
    icon="az-key"
    :active="active"
    :running="hovered"
  />
</template>
