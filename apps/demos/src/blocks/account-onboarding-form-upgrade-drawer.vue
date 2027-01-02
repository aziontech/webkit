<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Kbd from '@aziontech/ui/kbd'
  import Link from '@aziontech/ui/link'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import PlanFeatureList from '@aziontech/ui/plan-feature-list'
  import Separator from '@aziontech/ui/separator'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref, useTemplateRef } from 'vue'

  import { ONBOARDING_FORM_COPY, type OnboardingFormCopy } from './account-onboarding-form.onboarding-form-copy'
  import { pricingLinksOf } from './account-onboarding-form.onboarding-form-data'
  import type {
    OnboardingFormAddress,
    OnboardingFormBillingPeriod,
    OnboardingFormPlan
  } from './account-onboarding-form.vue'
  import UpgradeAddressCard from './account-onboarding-form-upgrade-address-card.vue'
  import UpgradeChargeCard from './account-onboarding-form-upgrade-charge-card.vue'
  import UpgradePaymentCard, { type OnboardingFormCard } from './account-onboarding-form-upgrade-payment-card.vue'

  const props = withDefaults(
    defineProps<{
      open: boolean
      upgrade: OnboardingFormPlan | undefined
      /** The page passed an account whose address the billing address can take. */
      accountInformation: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<OnboardingFormCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{ 'update:open': [open: boolean]; confirm: [] }>()

  const period = defineModel<OnboardingFormBillingPeriod>('period', { required: true })
  const card = defineModel<OnboardingFormCard>('card', { required: true })
  const editing = defineModel<boolean>('editing', { required: true })
  const address = defineModel<OnboardingFormAddress & { useAccountInformation: boolean }>(
    'address',
    {
      required: true
    }
  )

  const copy = computed<OnboardingFormCopy>(() => ({ ...ONBOARDING_FORM_COPY, ...props.labels }))
  const pricingLinks = computed(() => pricingLinksOf(copy.value))
  const upgradeFeatures = computed(() => props.upgrade?.features ?? [])
  const charge = computed(() => props.upgrade?.charge?.[period.value] ?? null)

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)
  const paymentCardEl = useTemplateRef<InstanceType<typeof UpgradePaymentCard>>('paymentCardEl')

  const onSubmit = () => {
    if (paymentCardEl.value && !paymentCardEl.value.keep()) return
    emit('confirm')
  }

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.upgrade,
    group: copy.value.shortcutGroup,
    element: formEl,
    when: () => props.open,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="open"
    size="large"
    side="end"
    @update:open="(next) => emit('update:open', next)"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="upgrade ? copy.upgradeTo(upgrade.name) : copy.upgrade"
        novalidate
        @submit.prevent="onSubmit"
      >
        <PanelHeader class="w-full">
          <DrawerTitle>{{ copy.upgradeTo(upgrade?.name ?? '') }}</DrawerTitle>
        </PanelHeader>

        <PanelBody>
          <div class="@container w-full">
            <div
              class="grid grid-cols-1 gap-(--spacing-lg) @3xl:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] @3xl:gap-(--spacing-xl)"
            >
              <aside
                v-if="upgrade"
                class="flex flex-col gap-(--spacing-md)"
              >
                <div class="flex flex-col gap-(--spacing-xs)">
                  <h3
                    class="flex shrink-0 items-center px-(--spacing-xs) text-label-lg text-(--text-default) @3xl:py-(--spacing-sm)"
                  >
                    {{ copy.included }}
                  </h3>

                  <div class="px-(--spacing-xs)">
                    <PlanFeatureList :items="upgradeFeatures" />
                  </div>
                </div>

                <div class="flex flex-col gap-(--spacing-xs)">
                  <Separator />
                  <div
                    v-for="link in pricingLinks"
                    :key="link.label"
                    class="ms-(--spacing-xs) w-fit"
                  >
                    <Link
                      :label="link.label"
                      :href="link.href"
                      target="_blank"
                      size="small"
                      class="w-full"
                    />
                  </div>
                </div>
              </aside>

              <div class="flex min-w-0 flex-col gap-(--spacing-lg)">
                <UpgradeChargeCard
                  v-model:period="period"
                  :charge="charge"
                  :labels="labels"
                />

                <UpgradePaymentCard
                  ref="paymentCardEl"
                  v-model:card="card"
                  v-model:editing="editing"
                  :labels="labels"
                />

                <UpgradeAddressCard
                  v-model:address="address"
                  :account-information="accountInformation"
                  :labels="labels"
                />
              </div>
            </div>
          </div>
        </PanelBody>

        <PanelFooter>
          <Button
            type="button"
            :label="copy.cancel"
            variant="outline"
            size="medium"
            @click="emit('update:open', false)"
          />
          <Button
            variant="primary"
            size="medium"
            type="submit"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            {{ copy.upgrade }}
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
</template>
