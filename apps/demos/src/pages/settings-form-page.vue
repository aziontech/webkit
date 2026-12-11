<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { onBeforeRouteLeave, useRouter } from 'vue-router'

  import { type ProfileAccountForm, sampleProfileAccount } from '../blocks/settings-form.sample'
  import SettingsFormProfile from '../blocks/settings-form-profile-page.vue'

  const LABELS = { accountTitle: 'General' }

  const router = useRouter()
  const profile = ref<ProfileAccountForm>({ ...sampleProfileAccount })
  const saving = ref(false)
  const deleting = ref(false)
  const deleted = ref(false)
  const pageEl = ref<InstanceType<typeof SettingsFormProfile> | null>(null)

  onBeforeRouteLeave(() => deleted.value || (pageEl.value?.confirmLeave() ?? true))

  const onSubmit = (_event: Event, values: ProfileAccountForm) => {
    saving.value = true
    setTimeout(() => {
      profile.value = { ...values }
      saving.value = false
    }, 900)
  }

  const onDelete = () => {
    deleting.value = true
    setTimeout(() => {
      deleting.value = false
      deleted.value = true
      toast.success(`The ${profile.value.accountName} account was deleted.`, { closable: true })
      router.push('/app/auth/sign-in')
    }, 900)
  }
</script>

<template>
  <SettingsFormProfile
    ref="pageEl"
    :profile="profile"
    :saving="saving"
    :deleting="deleting"
    :labels="LABELS"
    @submit="onSubmit"
    @delete="onDelete"
  />
</template>
