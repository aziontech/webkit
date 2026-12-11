<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref, watch } from 'vue'

  import { sampleMembers } from '../blocks/account-mfa-settings.sample'
  import AccountMfaSettings, { type MfaSettingsMember } from '../blocks/account-mfa-settings.vue'

  const members = ref<MfaSettingsMember[]>(sampleMembers.map((member) => ({ ...member })))
  const required = ref(false)

  watch(required, (now) => {
    toast.success(
      now
        ? 'Everyone signs in with a second factor from now on.'
        : 'People can sign in with a password only again.',
      { closable: true }
    )
  })

  const onRemind = (_event: Event, member: MfaSettingsMember) => {
    toast.success(`Setup reminder sent to ${member.email}.`, { closable: true })
  }

  const onReset = (_event: MouseEvent, member: MfaSettingsMember) => {
    members.value = members.value.map((item) =>
      item.id === member.id ? { ...item, enabled: false, method: '', since: null } : item
    )
    toast.success(`MFA was reset for ${member.name}.`, { closable: true })
  }
</script>

<template>
  <AccountMfaSettings
    v-model:required="required"
    :members="members"
    @remind="onRemind"
    @reset="onReset"
  />
</template>
