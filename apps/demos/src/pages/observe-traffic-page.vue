<script setup lang="ts">
  import { ref } from 'vue'

  import DashboardConfigurable from '../blocks/dashboard-configurable.vue'
  import { useMockRequest } from '../lib/mock-request'
  import { trafficLayout } from '../lib/observe'

  const editing = ref(false)
  const { loading, run: refresh } = useMockRequest(700)
</script>

<template>
  <DashboardConfigurable
    v-model:layout="trafficLayout"
    v-model:editing="editing"
    :loading="loading"
    @retry="refresh()"
  />
</template>
