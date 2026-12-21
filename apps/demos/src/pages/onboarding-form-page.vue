<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import OnboardingForm, {
    type OnboardingFormDraft,
    type OnboardingFormValues
  } from '../blocks/account-onboarding-form.vue'
  import { useDemoState } from '../lib/demo-state'
  import { CURRENT_ORGANIZATION_ID, organizationAccents } from '../lib/organization-marks'

  const STEPS = ['/console/onboarding', '/console/onboarding/plan', '/console/onboarding/profile']
  const STEP_DRAFTS: OnboardingFormDraft[] = [
    {},
    { fullName: 'Jane Doe', organizationName: 'Acme Inc.' },
    { fullName: 'Jane Doe', organizationName: 'Acme Inc.', plan: 'free' }
  ]
  const PROFILE_STEP = 2
  const PROFILE_ANSWERS: OnboardingFormDraft = { usage: 'work', role: 'software_developer' }

  const route = useRoute()
  const router = useRouter()
  const creating = ref(false)

  const step = computed({
    get: () => Math.max(0, STEPS.indexOf(route.path)),
    set: (next: number) => {
      if (STEPS[next] && STEPS[next] !== route.path) router.push(STEPS[next])
    }
  })

  const { state, clear } = useDemoState()
  const profileState = computed(() => (step.value === PROFILE_STEP ? state.value : ''))
  const defaultValues = computed<OnboardingFormDraft>(() => ({
    ...STEP_DRAFTS[step.value],
    ...(profileState.value ? PROFILE_ANSWERS : {})
  }))
  const loading = computed(() => creating.value || profileState.value === 'loading')
  const error = computed(() =>
    profileState.value === 'error' && !creating.value
      ? 'The organization was not created. Your answers are kept.'
      : ''
  )

  const formKey = ref(0)
  watch(profileState, (next, previous) => {
    if (next || previous === 'loading') formKey.value += 1
  })

  const onSubmit = (_event: Event, values: OnboardingFormValues) => {
    organizationAccents[CURRENT_ORGANIZATION_ID] = values.accent
    creating.value = true
    if (state.value) clear()
    setTimeout(() => {
      creating.value = false
      toast.success(`${values.organizationName} created.`, { closable: true })
      router.push('/console/resources')
    }, 900)
  }
</script>

<template>
  <OnboardingForm
    :key="formKey"
    class="max-h-(--demo-viewport-height)"
    v-model:step="step"
    :default-values="defaultValues"
    :loading="loading"
    :error="error"
    @submit="onSubmit"
    @cancel="router.push('/console/onboarding')"
  />
</template>
