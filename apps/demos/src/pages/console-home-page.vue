<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleRegisteredDomains } from '../blocks/dashboard-home.sample'
  import DashboardHome, {
    type HomeDashboardDomainAvailability,
    type HomeDashboardMetrics,
    type HomeDashboardTile
  } from '../blocks/dashboard-home.vue'
  import { useDemoState } from '../lib/demo-state'
  import { homeApplications, homeDomains, homeRecents, homeWorkloads } from '../lib/home'
  import { useMockRequest } from '../lib/mock-request'
  import { addDomain, domains } from '../lib/products'
  import { account } from '../lib/store'

  const router = useRouter()
  const firstName = computed(() => account.name.split(' ')[0] ?? account.name)

  const tiles: HomeDashboardTile[] = [
    {
      id: 'requests',
      label: 'Requests',
      unit: 'M',
      hint: 'Requests your workloads answered in the selected window.'
    },
    {
      id: 'data-transferred',
      label: 'Data transferred',
      unit: 'GB',
      hint: 'Total bytes delivered across all your resources.'
    },
    {
      id: 'origin-offload',
      label: 'Origin offload (requests)',
      unit: '%',
      hint: 'Share of requests answered from cache instead of your origin.'
    },
    {
      id: 'server-error-rate',
      label: 'Server error rate',
      unit: '%',
      hint: 'Share of requests that ended in a 5xx status.',
      inverse: true
    },
    {
      id: 'mitigated-requests',
      label: 'Mitigated requests',
      unit: 'K',
      hint: 'Requests blocked or challenged by your firewall rules.'
    }
  ]

  const metrics: HomeDashboardMetrics = {
    requests: { value: 48.2, delta: 8.1 },
    'data-transferred': { value: 842, delta: 12.4 },
    'origin-offload': { value: 91.4, delta: 2.3 },
    'server-error-rate': { value: 0.12, delta: -0.4 },
    'mitigated-requests': { value: 312, delta: 5.6 }
  }

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )
  const isNewAccount = computed(() => state.value === 'empty')

  const { loading: checkingDomain, run: runCheck } = useMockRequest(700)
  const domainAvailability = ref<HomeDashboardDomainAvailability>()

  const isRegistered = (name: string) =>
    sampleRegisteredDomains.includes(name) || domains.value.some((row) => row.domain === name)

  const onCheckDomain = (_event: Event, name: string) => {
    runCheck(() => {
      domainAvailability.value = { name, registered: isRegistered(name.trim().toLowerCase()) }
    })
  }

  const onRegisterDomain = (_event: Event, name: string) => {
    const { id, domain } = addDomain(name.trim().toLowerCase())
    toast.success(`${domain} registered.`, { closable: true })
    void router.push(`/console/domains/${id}`)
  }
</script>

<template>
  <DashboardHome
    :user-name="firstName"
    :tiles="tiles"
    :metrics="isNewAccount ? {} : metrics"
    :workloads="isNewAccount ? [] : homeWorkloads"
    :applications="isNewAccount ? [] : homeApplications"
    :domains="isNewAccount ? [] : homeDomains"
    :recents="isNewAccount ? [] : homeRecents"
    :loading="loading"
    :error="error"
    :checking-domain="checkingDomain"
    :domain-availability="domainAvailability"
    @retry="refresh(clear)"
    @create-project="router.push('/console/create')"
    @check-domain="onCheckDomain"
    @register-domain="onRegisterDomain"
  />
</template>
