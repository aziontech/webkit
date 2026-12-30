<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'

  import { sampleOwners, sampleServiceProvider } from '../blocks/account-sso-settings.sample'
  import AccountSsoSettings, { type SsoSettingsSaveValue } from '../blocks/account-sso-settings.vue'
  import { users } from '../lib/account'
  import { useMockRequest, useMockSave } from '../lib/mock-request'
  import { noSso, sso, ssoFromSave, ssoRequired } from '../lib/sso'

  const recoveryUrl = 'https://console.example.com/sign-in/owner'

  const { loading, run } = useMockRequest(600)
  const { loading: saving, run: runSave } = useMockSave()
  const { loading: requiring, run: runRequire } = useMockSave()
  const { loading: relaxing, run: runRelax } = useMockSave()
  const { loading: deleting, run: runDelete } = useMockSave()
  const { run: runTest } = useMockSave(1100)
  const { run: runVerify } = useMockSave(1100)
  const editing = ref(false)

  const ownerEmails = new Set(sampleOwners.map((owner) => owner.email))
  const peopleCount = computed(
    () => users.value.filter((user) => !ownerEmails.has(user.email)).length
  )

  const onSave = (_event: Event, value: SsoSettingsSaveValue) =>
    runSave(() => {
      sso.value = ssoFromSave(sso.value, value)
      ssoRequired.value = false
      toast.success(`${value.name} saved. Test the connection next.`, { closable: true })
    })

  const onTest = () => {
    const tested = sso.value.connection
    sso.value = { ...sso.value, test: { status: 'running' } }
    runTest(() => {
      if (sso.value.connection !== tested) return
      sso.value = { ...sso.value, test: { status: 'success', at: new Date() } }
    })
  }

  const setDomain = (status: 'running' | 'success') => {
    if (sso.value.domain) sso.value = { ...sso.value, domain: { ...sso.value.domain, status } }
  }
  const onVerify = () => {
    setDomain('running')
    runVerify(() => setDomain('success'))
  }

  const onRequire = () =>
    runRequire(() => {
      ssoRequired.value = true
      toast.success(`Everyone but account owners signs in with ${sso.value.connection?.name}.`, {
        closable: true
      })
    })

  const onRelax = () =>
    runRelax(() => {
      ssoRequired.value = false
      toast.success('People can sign in with a password again.', { closable: true })
    })

  const onDisconnect = () => {
    const name = sso.value.connection?.name ?? ''
    runDelete(() => {
      sso.value = noSso()
      toast.success(`${name} disconnected. Everyone signs in with a password.`, { closable: true })
    })
  }
</script>

<template>
  <AccountSsoSettings
    v-model:editing="editing"
    :connection="sso.connection"
    :test="sso.test"
    :domain="sso.domain"
    :owners="sampleOwners"
    :people-count="peopleCount"
    :service-provider="sampleServiceProvider"
    :recovery-url="recoveryUrl"
    :loading="loading"
    :saving="saving"
    :required="ssoRequired"
    :requiring="requiring"
    :relaxing="relaxing"
    :deleting="deleting"
    @save="onSave"
    @require="onRequire"
    @relax="onRelax"
    @test="onTest"
    @verify-domain="onVerify"
    @disconnect="onDisconnect"
    @retry="run()"
  />
</template>
