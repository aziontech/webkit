<script setup lang="ts">
  import type { PropertyFilterQuery } from '@aziontech/ui/property-filter'
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import DashboardAlerts, { type AlertsDashboardProps } from '../blocks/dashboard-alerts.vue'
  import { useDemoState } from '../lib/demo-state'
  import { alertQuery, alertsNow, useShownPeriod } from '../lib/observe'
  import { alertsFor } from '../lib/observe-periods'

  const route = useRoute()
  const router = useRouter()
  const { state, clear } = useDemoState()
  const { period, shown, loading: refreshing, refresh } = useShownPeriod<string>('30d')
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )

  const noAlerts: AlertsDashboardProps = {
    kpis: {},
    periods: [],
    series: [],
    openByLevel: [],
    types: [],
    entities: [],
    alerts: []
  }
  const data = computed<AlertsDashboardProps>(() =>
    state.value === 'empty' && shown.value !== '90d' ? noAlerts : alertsFor(shown.value)
  )

  const query = ref(alertQuery(route.query.alert))

  const showOpenAlerts = () => {
    if (!query.value.tokens.length) return
    requestAnimationFrame(() =>
      document.getElementById('open-alerts')?.scrollIntoView({ block: 'start' })
    )
  }

  const onQuery = (next: PropertyFilterQuery) => {
    query.value = next
    if (!route.query.alert) return
    const { alert: _alert, ...rest } = route.query
    void router.replace({ path: route.path, query: rest, hash: route.hash })
  }

  watch(
    () => route.query.alert,
    (id) => {
      if (!id) return
      query.value = alertQuery(id)
      showOpenAlerts()
    }
  )
  onMounted(showOpenAlerts)
</script>

<template>
  <DashboardAlerts
    v-bind="data"
    v-model:period="period"
    :query="query"
    filterable
    :now="alertsNow"
    :loading="loading"
    :error="error"
    @update:query="onQuery"
    @retry="refresh(clear)"
  />
</template>
