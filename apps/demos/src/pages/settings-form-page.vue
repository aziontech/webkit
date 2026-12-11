<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'

  import { type ProfileAccountForm, sampleProfileAccount } from '../blocks/settings-form.sample'
  import SettingsFormProfile from '../blocks/settings-form-profile-page.vue'

  const router = useRouter()
  const profile = ref<ProfileAccountForm>({ ...sampleProfileAccount })
  const saving = ref(false)
  const deleting = ref(false)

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
      toast.success(`The ${profile.value.accountName} account was deleted.`, { closable: true })
      router.push('/app/auth/sign-in')
    }, 900)
  }
</script>

<template>
  <SettingsFormProfile
    :profile="profile"
    :saving="saving"
    :deleting="deleting"
    @submit="onSubmit"
    @delete="onDelete"
  />
</template>
