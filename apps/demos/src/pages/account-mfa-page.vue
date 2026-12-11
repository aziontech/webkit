<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref, watch } from 'vue'

  import { sampleMembers } from '../blocks/account-mfa-settings.sample'
  import AccountMfaSettings, { type MfaSettingsMember } from '../blocks/account-mfa-settings.vue'

  const members = ref<MfaSettingsMember[]>([...sampleMembers])
  const required = ref(false)
  const loading = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined

  watch(required, (isRequired) => {
    toast.success(
      isRequired
        ? 'Multi-factor authentication is now required.'
        : 'Multi-factor authentication is now optional.',
      { closable: true }
    )
  })

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    clearTimeout(refreshTimer)
    refreshTimer = setTimeout(() => {
      loading.value = false
    }, 700)
  }

  const onRemind = (_event: Event, member: MfaSettingsMember) => {
    toast.success(`Reminder sent to ${member.email}.`, { closable: true })
  }

  const onReset = (_event: MouseEvent, member: MfaSettingsMember) => {
    toast.success(`Multi-factor authentication reset for ${member.name}.`, { closable: true })
  }
</script>

<template>
  <AccountMfaSettings
    v-model:required="required"
    :members="members"
    :loading="loading"
    @refresh="refresh"
    @retry="refresh"
    @remind="onRemind"
    @reset="onReset"
  />
</template>
