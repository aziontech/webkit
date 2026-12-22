<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import { type PaymentBrandId } from '@aziontech/ui/payment-brand'
  import { type PaymentCardFormValue } from '@aziontech/ui/payment-card-form'
  import { type PlanFeatureListItem } from '@aziontech/ui/plan-feature-list'
  import Progress from '@aziontech/ui/progress'
  import { type TagSeverity, type TagVariant } from '@aziontech/ui/tag'
  import { useContentHeight } from '@aziontech/ui/use-content-height'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, nextTick, reactive, ref, useId } from 'vue'

  import { ONBOARDING_FORM_COPY, type OnboardingFormCopy } from './account-onboarding-form.onboarding-form-copy'
  import { accentColorsOf, onboardingStepsOf } from './account-onboarding-form.onboarding-form-data'
  import { sampleAccount, samplePlans } from './account-onboarding-form.sample'
  import { useCreateOutcome } from './account-onboarding-form.use-create-outcome'
  import { cardOnFileOf, useUpgradeDraft } from './account-onboarding-form.use-upgrade-draft'
  import OnboardingHeader from './account-onboarding-form-onboarding-header.vue'
  import OrganizationPreview from './account-onboarding-form-organization-preview.vue'
  import OrganizationStep from './account-onboarding-form-organization-step.vue'
  import PlanStep from './account-onboarding-form-plan-step.vue'
  import ProfileStep from './account-onboarding-form-profile-step.vue'
  import UpgradeDrawer from './account-onboarding-form-upgrade-drawer.vue'

  /** How often a paid plan is billed. */
  export type OnboardingFormBillingPeriod = 'monthly' | 'yearly'

  /** What a paid plan charges for one billing period. */
  export interface OnboardingFormCharge {
    /** The lines above the total: next charge, subtotal, discount. */
    rows: { label: string; value: string; suffix?: string }[]
    /** The total and what it covers. */
    total: { value: string; suffix: string }
  }

  /** One plan row of the plan step. */
  export interface OnboardingFormPlan {
    /** Stable key, sent as the chosen plan. */
    value: string
    /** What the person is working on, the row's first line. */
    label: string
    /** The row's second line. */
    description: string
    /** The row's accessible name, with the plan and its price. */
    ariaLabel: string
    /** Plan name, shown in the tag and the upgrade drawer title. */
    name: string
    /** Tag severity. */
    severity?: TagSeverity
    /** Tag variant. */
    variant?: TagVariant
    /** Price line under the tag. */
    price: string
    /** What the upgrade includes; a plan with no charge selects without the drawer. */
    features?: PlanFeatureListItem[]
    /** The charge per billing period; set it for a paid plan, which opens the upgrade drawer. */
    charge?: Record<OnboardingFormBillingPeriod, OnboardingFormCharge>
  }

  /** A billing address. */
  export interface OnboardingFormAddress {
    /** Country option value. */
    country: string | undefined
    /** Postal code. */
    postalCode: string
    /** State option value. */
    state: string | undefined
    /** City option value. */
    city: string | undefined
    /** Street line. */
    line1: string
    /** Apartment or suite line. */
    line2: string
  }

  /** The signed-in account the organization is created for. */
  export interface OnboardingFormAccount {
    /** Sign-in address, shown in the wireframe and used when no full name is typed. */
    email: string
    /** The person's photo URL; empty shows the initials. */
    avatar?: string
    /** The account address the upgrade drawer reuses by default. */
    address: OnboardingFormAddress
    /** Last four digits of the card on file. */
    cardLast4: string
    /** Brand of the card on file; Visa when left out. */
    cardBrand?: PaymentBrandId
  }

  /** The answers Create organization sends. */
  export interface OnboardingFormValues {
    /** The person's full name. */
    fullName: string
    /** The organization name. */
    organizationName: string
    /** The organization mark color. */
    accent: string
    /** The chosen plan value. */
    plan: string
    /** Billing period chosen in the upgrade drawer. */
    billingPeriod: OnboardingFormBillingPeriod
    /** Billing address chosen in the upgrade drawer. */
    billingAddress: OnboardingFormAddress
    /** The new card typed in the upgrade drawer, or null for the card on file. */
    card: PaymentCardFormValue | null
    /** How the platform will be used. */
    usage: string
    /** The person's role. */
    role: string
    /** Whether to schedule an onboarding session. */
    session: boolean
  }

  /** Answers the form opens with. */
  export type OnboardingFormDraft = Partial<
    Pick<
      OnboardingFormValues,
      'fullName' | 'organizationName' | 'accent' | 'plan' | 'usage' | 'role' | 'session'
    >
  >

  /** The form's own copy; any key replaces the English default. */
  export type OnboardingFormLabels = Partial<OnboardingFormCopy>

  export interface OnboardingFormProps {
    /** The signed-in account. Left out, the sample renders. */
    account?: OnboardingFormAccount
    /** The plans of the plan step. Left out, the sample renders. */
    plans?: OnboardingFormPlan[]
    /** Answers the form opens with, such as a draft restored from storage. */
    defaultValues?: OnboardingFormDraft
    /** The create request is in flight: the last step locks and Create organization spins. */
    loading?: boolean
    /** Why the organization was not created, shown in the danger alert with Try again; the answers are kept. */
    error?: string
    /** Focus the open step's first field when the screen mounts; turn off when the form is embedded in a longer page. */
    autofocus?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: OnboardingFormLabels
  }

  const props = withDefaults(defineProps<OnboardingFormProps>(), {
    account: undefined,
    plans: undefined,
    defaultValues: () => ({}),
    loading: false,
    error: '',
    autofocus: true,
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: OnboardingFormValues]
    cancel: [event: MouseEvent]
  }>()

  const step = defineModel<number>('step', { default: 0 })

  const copy = computed<OnboardingFormCopy>(() => ({ ...ONBOARDING_FORM_COPY, ...props.labels }))

  const account = computed(() => props.account ?? sampleAccount)
  const plans = computed(() => props.plans ?? samplePlans)
  const email = computed(() => account.value.email)

  const fullName = ref(props.defaultValues.fullName ?? '')
  const organizationName = ref(props.defaultValues.organizationName ?? '')
  const accent = ref(props.defaultValues.accent ?? 'orange')
  const organizationSubmitted = ref(false)

  const previewName = computed(() => organizationName.value.trim() || copy.value.previewName)
  const ownerName = computed(() => fullName.value.trim())
  const accentColors = computed(() => accentColorsOf(accent.value))

  const plan = ref<string | undefined>(props.defaultValues.plan)
  const pendingPlanId = ref('')
  const upgradeOpen = ref(false)
  const planSubmitted = ref(false)
  const period = ref<OnboardingFormBillingPeriod>('yearly')
  const editing = ref(false)
  const card = ref(cardOnFileOf(account.value))
  const address = reactive({ useAccountInformation: true, ...account.value.address })
  const {
    answers: upgradeAnswers,
    start: startUpgradeDraft,
    confirm: confirmUpgradeDraft,
    clear: clearUpgrade
  } = useUpgradeDraft(() => account.value, { period, card, editing, address })

  const upgrade = computed(() =>
    pendingPlanId.value ? plans.value.find((item) => item.value === pendingPlanId.value) : undefined
  )

  const selectPlan = (value: string | undefined) => {
    if (!value) return
    planSubmitted.value = false
    if (!plans.value.find((item) => item.value === value)?.charge) {
      plan.value = value
      clearUpgrade()
      return
    }
    pendingPlanId.value = value
    startUpgradeDraft()
    upgradeOpen.value = true
  }

  const onOpenChange = (isOpen: boolean) => {
    upgradeOpen.value = isOpen
    if (!isOpen) pendingPlanId.value = ''
  }

  const steps = computed(() => onboardingStepsOf(copy.value))
  const current = computed(() => steps.value[step.value] ?? steps.value[0])
  const lastStep = computed(() => step.value === steps.value.length - 1)
  const titleId = useId()
  const { enterFrom } = useEnterFrom(
    () => steps.value.map((item) => item.id),
    () => current.value.id
  )
  const titleEl = ref<HTMLElement | null>(null)
  const formEl = ref<HTMLFormElement | null>(null)
  const { height: cardHeight, resizing, onTransitionend } = useContentHeight(formEl)

  const goTo = async (next: number) => {
    step.value = next
    await nextTick()
    titleEl.value?.focus()
  }

  const confirmUpgrade = () => {
    plan.value = pendingPlanId.value
    confirmUpgradeDraft()
    onOpenChange(false)
    if (!lastStep.value) void goTo(step.value + 1)
  }

  const usage = ref<string | undefined>(props.defaultValues.usage)
  const role = ref<string | undefined>(props.defaultValues.role)
  const session = ref(props.defaultValues.session ?? false)
  const profileSubmitted = ref(false)
  const creating = computed(() => props.loading)
  const outcome = ref('')

  const stepValid = (position: number) => {
    if (position === 0) return Boolean(fullName.value.trim() && organizationName.value.trim())
    if (position === 1) return Boolean(plan.value)
    return Boolean(usage.value && role.value)
  }

  const showMissing = async (position: number) => {
    if (position === 0) organizationSubmitted.value = true
    else if (position === 1) planSubmitted.value = true
    else profileSubmitted.value = true
    if (position !== step.value) await goTo(position)
    await focusFirstInvalid(formEl.value)
  }

  const createOrganization = (event: Event) => {
    if (creating.value) return
    outcome.value = ''
    const missing = steps.value.findIndex((_, position) => !stepValid(position))
    if (missing >= 0 || !plan.value || !usage.value || !role.value) {
      void showMissing(missing)
      return
    }
    emit('submit', event, {
      fullName: fullName.value.trim(),
      organizationName: organizationName.value.trim(),
      accent: accent.value,
      plan: plan.value,
      ...upgradeAnswers.value,
      usage: usage.value,
      role: role.value,
      session: session.value
    })
  }

  const onSubmit = (event: Event) => {
    if (creating.value) return
    if (lastStep.value) createOrganization(event)
    else if (stepValid(step.value)) void goTo(step.value + 1)
    else void showMissing(step.value)
  }

  const back = () => {
    if (creating.value || step.value === 0) return
    void goTo(step.value - 1)
  }

  const cancel = (event: MouseEvent) => {
    if (creating.value) return
    fullName.value = ''
    organizationName.value = ''
    accent.value = 'orange'
    organizationSubmitted.value = false
    plan.value = undefined
    clearUpgrade()
    planSubmitted.value = false
    usage.value = undefined
    role.value = undefined
    session.value = false
    profileSubmitted.value = false
    outcome.value = ''
    step.value = 0
    emit('cancel', event)
  }

  useCreateOutcome({
    outcome,
    error: () => props.error,
    loading: () => props.loading,
    autofocus: () => props.autofocus,
    formEl
  })
</script>

<template>
  <div
    data-block="account/account-onboarding-form"
    class="flex h-dvh flex-col overflow-hidden bg-(--bg-canvas)"
  >
    <OnboardingHeader
      :creating="creating"
      :labels="labels"
      @cancel="cancel"
    />

    <main
      class="animate-page-enter motion-reduce:animate-none flex min-h-0 flex-1 flex-col overflow-y-auto lg:overflow-hidden"
    >
      <div
        class="layout-column layout-boundary grid flex-1 grid-cols-1 items-center gap-(--spacing-2xl) lg:min-h-0 lg:grid-cols-2 lg:items-start lg:overflow-y-auto"
      >
        <div class="flex w-full max-w-(--container-xl) flex-col justify-self-center">
          <Card
            :padded="false"
            class="w-full"
          >
            <Progress
              :value="step + 1"
              :max="steps.length"
              size="small"
              class="shrink-0"
              :aria-label="copy.stepOf(step + 1, steps.length)"
            />

            <div class="p-(--spacing-md)">
              <div
                :style="cardHeight ? { height: `${cardHeight}px` } : undefined"
                :data-resizing="resizing || null"
                class="transition-all duration-moderate-02 ease-productive-entrance motion-safe:data-resizing:overflow-hidden motion-reduce:transition-none"
                @transitionend.self="onTransitionend"
              >
                <form
                  ref="formEl"
                  class="flex flex-col gap-(--spacing-lg)"
                  :aria-labelledby="titleId"
                  novalidate
                  @submit.prevent="onSubmit"
                >
                  <header class="flex flex-col gap-(--spacing-xs)">
                    <div class="flex flex-col gap-(--spacing-2xs)">
                      <p class="text-label-sm text-(--text-muted)">
                        {{ copy.stepOf(step + 1, steps.length) }}
                      </p>
                      <h1
                        :id="titleId"
                        ref="titleEl"
                        tabindex="-1"
                        class="text-heading-sm text-(--text-default) focus:outline-none"
                      >
                        {{ current.title }}
                      </h1>
                    </div>
                    <p class="text-body-sm text-(--text-muted)">{{ current.description }}</p>
                  </header>

                  <div
                    :key="current.id"
                    :data-enter-from="enterFrom ?? undefined"
                    class="flex flex-col gap-(--spacing-lg) data-[enter-from=end]:animate-content-enter-from-end data-[enter-from=start]:animate-content-enter-from-start motion-reduce:animate-none"
                  >
                    <OrganizationStep
                      v-if="current.id === 'organization'"
                      v-model:full-name="fullName"
                      v-model:organization-name="organizationName"
                      v-model:accent="accent"
                      :submitted="organizationSubmitted"
                      :labels="labels"
                    />
                    <PlanStep
                      v-else-if="current.id === 'plan'"
                      :plans="plans"
                      :selected="pendingPlanId || plan"
                      :invalid="planSubmitted && !plan"
                      :labels="labels"
                      @select="selectPlan"
                    />
                    <template v-else>
                      <Alert
                        v-if="outcome === 'failed'"
                        key="failed"
                        severity="danger"
                        size="small"
                        :label="error"
                      >
                        <template #actions>
                          <Button
                            :label="copy.retry"
                            variant="secondary"
                            size="small"
                            @click="createOrganization"
                          />
                        </template>
                      </Alert>
                      <Alert
                        v-else-if="outcome === 'created'"
                        key="created"
                        severity="success"
                        size="small"
                        :label="copy.created"
                      />

                      <ProfileStep
                        v-model:usage="usage"
                        v-model:role="role"
                        v-model:session="session"
                        :submitted="profileSubmitted"
                        :creating="creating"
                        :labels="labels"
                      />
                    </template>
                  </div>

                  <div class="flex flex-wrap items-center gap-(--spacing-sm)">
                    <Button
                      v-if="step > 0"
                      :label="copy.back"
                      variant="outline"
                      size="large"
                      :disabled="creating"
                      @click="back"
                    />
                    <Button
                      :label="lastStep ? copy.createOrganization : copy.continue"
                      size="large"
                      type="submit"
                      class="shrink-0 grow"
                      :loading="creating"
                    />
                  </div>
                </form>
              </div>
            </div>
          </Card>

          <UpgradeDrawer
            v-model:period="period"
            v-model:card="card"
            v-model:editing="editing"
            v-model:address="address"
            :open="upgradeOpen"
            :upgrade="upgrade"
            :labels="labels"
            @update:open="onOpenChange"
            @confirm="confirmUpgrade"
          />
        </div>

        <OrganizationPreview
          :preview-name="previewName"
          :owner-name="ownerName"
          :email="email"
          :avatar="account.avatar"
          :accent-colors="accentColors"
          :labels="labels"
        />
      </div>
    </main>
  </div>
</template>
