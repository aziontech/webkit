<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import AccountMfaSettings, { type MfaSettingsMember } from '../account-mfa-settings.vue'
  import { sampleMembers } from '../sample'

  const members = ref<MfaSettingsMember[]>(sampleMembers)
  const resetting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onReset = (_event: MouseEvent, member: MfaSettingsMember) => {
    resetting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      members.value = members.value.map((item) =>
        item.id === member.id ? { ...item, enabled: false, method: '', since: null } : item
      )
      resetting.value = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <AccountMfaSettings
    :members="members"
    :resetting="resetting"
    @reset="onReset"
  />
</template>
