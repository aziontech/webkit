<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import PolicySettingsPage from '../parts/policy-settings-page.vue'
  import { sampleLogsHref, samplePolicy, samplePolicyProjectName } from '../sample'

  const loading = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onSubmit = () => {
    loading.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      loading.value = false
    }, 900)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <PolicySettingsPage
    :record="samplePolicy"
    :project-name="samplePolicyProjectName"
    :logs-href="sampleLogsHref('firewall', samplePolicy.name)"
    :loading="loading"
    @submit="onSubmit"
  />
</template>
