<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { samplePlans } from '../blocks/account-change-plan-drawer.sample'
  import {
    sampleAccount,
    samplePlans as sampleOnboardingPlans
  } from '../blocks/account-onboarding-form.sample'
  import OnboardingForm, {
    type OnboardingFormDraft,
    type OnboardingFormValues
  } from '../blocks/account-onboarding-form.vue'
  import { billing, freeSubscription } from '../lib/account'
  import { useDemoState } from '../lib/demo-state'
  import { useInAppLinks } from '../lib/in-app-links'
  import { organizationAccents } from '../lib/organization-marks'
  import { profile } from '../lib/profile'
  import { account } from '../lib/store'
  import {
    createGroup,
    createOrganization,
    createWorkspace,
    currentOrganization,
    organizations,
    switchWorkspace
  } from '../lib/workspaces'

  const STEPS = ['/console/onboarding', '/console/onboarding/plan', '/console/onboarding/profile']
  const known: OnboardingFormDraft = {
    fullName: account.name,
    organizationName: currentOrganization.value?.name ?? '',
    accent: organizationAccents[currentOrganization.value?.id ?? '']
  }
  const STEP_DRAFTS: OnboardingFormDraft[] = [{}, known, { ...known, plan: 'free' }]
  const PROFILE_STEP = 2
  const PROFILE_ANSWERS: OnboardingFormDraft = { usage: 'work', role: 'software_developer' }

  const route = useRoute()
  const router = useRouter()
  const creating = ref(false)

  useInAppLinks()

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

  const openOrganization = (name: string, accent: string) => {
    const existing = organizations.value.find(
      (entry) => entry.name.toLowerCase() === name.toLowerCase()
    )
    const organization = existing ?? createOrganization({ name })
    organizationAccents[organization.id] = accent
    if (!existing) {
      const group = createGroup({ name: 'General', organizationId: organization.id })
      createWorkspace({ name: 'Production', groupId: group.id, labels: [] })
    }
    if (organization.id !== currentOrganization.value?.id) switchWorkspace(organization.id)
    return existing ? `${name} updated.` : `${name} created. You are now working in it.`
  }

  const saveAccount = (values: OnboardingFormValues) => {
    const fullName = values.fullName.trim()
    const [firstName = '', ...lastNames] = fullName.split(/\s+/)
    account.name = fullName
    profile.value = { ...profile.value, firstName, lastName: lastNames.join(' ') }
    const plan = samplePlans.find((entry) => entry.name.toLowerCase() === values.plan)
    const monthly = Number(plan?.card[values.billingPeriod].value)
    billing.value = {
      ...billing.value,
      subscription: {
        ...freeSubscription,
        plan: plan?.name ?? freeSubscription.plan,
        nextChargeAmount: Number.isFinite(monthly)
          ? monthly * (values.billingPeriod === 'yearly' ? 12 : 1)
          : freeSubscription.nextChargeAmount
      }
    }
  }

  const onSubmit = (_event: Event, values: OnboardingFormValues) => {
    creating.value = true
    if (state.value) clear()
    setTimeout(() => {
      creating.value = false
      saveAccount(values)
      toast.success(openOrganization(values.organizationName, values.accent), { closable: true })
      router.push('/console/resources')
    }, 900)
  }
</script>

<template>
  <OnboardingForm
    :key="formKey"
    class="max-h-(--demo-viewport-height)"
    v-model:step="step"
    :account="sampleAccount"
    :plans="sampleOnboardingPlans"
    :default-values="defaultValues"
    :loading="loading"
    :error="error"
    @submit="onSubmit"
    @cancel="router.push('/console')"
  />
</template>
