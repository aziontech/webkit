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
  import { account } from '../lib/navigation'

  const router = useRouter()
  const firstName = computed(() => account.name.split(' ')[0] ?? '')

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
      hint: 'Share of requests that ended in a 5xx status.'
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

  const loading = ref(false)
  const checkingDomain = ref(false)
  const domainAvailability = ref<HomeDashboardDomainAvailability>()
  let refreshTimer: ReturnType<typeof setTimeout> | undefined
  let checkTimer: ReturnType<typeof setTimeout> | undefined

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onCheckDomain = (_event: Event, name: string) => {
    checkingDomain.value = true
    clearTimeout(checkTimer)
    checkTimer = setTimeout(() => {
      domainAvailability.value = {
        name,
        registered: sampleRegisteredDomains.includes(name.trim().toLowerCase())
      }
      checkingDomain.value = false
    }, 700)
  }
</script>

<template>
  <DashboardHome
    :user-name="firstName"
    :tiles="tiles"
    :metrics="metrics"
    :loading="loading"
    :checking-domain="checkingDomain"
    :domain-availability="domainAvailability"
    @retry="refresh"
    @create-project="router.push('/app/create')"
    @check-domain="onCheckDomain"
    @register-domain="(_event, name) => toast.info(`Registering ${name} is not part of this mock.`)"
    @copy-prompt="toast.info('Copying the agent prompt is not part of this mock.')"
  />
</template>
