<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { sampleDomains } from '../blocks/dashboard-home.sample'
  import DashboardHome, { type HomeDashboardDomainAvailability } from '../blocks/dashboard-home.vue'
  import { account } from '../lib/store'

  const router = useRouter()
  const firstName = computed(() => account.name.split(' ')[0] ?? account.name)
  const availability = ref<HomeDashboardDomainAvailability>()

  const onCheckDomain = (name: string) => {
    availability.value = {
      name,
      registered: sampleDomains.some((domain) => domain.name === name)
    }
  }
</script>

<template>
  <DashboardHome
    :user-name="firstName"
    :domain-availability="availability"
    @create-project="router.push('/app/create')"
    @check-domain="onCheckDomain"
  />
</template>
