<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { watch } from 'vue'

  import AccountMfaSettings, { type MfaSettingsMember } from '../blocks/account-mfa-settings.vue'
  import { mfaMembers, mfaRequired } from '../lib/account'
  import { useMockRequest, useMockSave } from '../lib/mock-request'

  const { loading, run } = useMockRequest(600)
  const { loading: resetting, run: runReset } = useMockSave()
  const { loading: requiring, run: runRequire } = useMockSave()
  const { loading: relaxing, run: runRelax } = useMockSave()

  watch(mfaRequired, (now) => {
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

  const onReset = (_event: MouseEvent, member: MfaSettingsMember) =>
    runReset(() => {
      mfaMembers.value = mfaMembers.value.map((item) =>
        item.id === member.id ? { ...item, enabled: false, method: '', since: null } : item
      )
      toast.success(`MFA was reset for ${member.name}.`, { closable: true })
    })

  const onRequire = () =>
    runRequire(() => {
      mfaRequired.value = true
    })

  const onRelax = () =>
    runRelax(() => {
      mfaRequired.value = false
    })
</script>

<template>
  <AccountMfaSettings
    :required="mfaRequired"
    :members="mfaMembers"
    :loading="loading"
    :resetting="resetting"
    :requiring="requiring"
    :relaxing="relaxing"
    @refresh="run()"
    @retry="run()"
    @remind="onRemind"
    @reset="onReset"
    @require="onRequire"
    @relax="onRelax"
  />
</template>
