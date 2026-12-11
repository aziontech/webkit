<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import PaymentBrand from '@aziontech/ui/payment-brand'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import { computed } from 'vue'

  import type { CardField, CardFormIds } from './account-change-plan-drawer.change-plan-card'
  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from './account-change-plan-drawer.change-plan-drawer-copy'
  import type { ChangePlanDrawerCard } from './account-change-plan-drawer.vue'

  export interface UpgradePaymentCardProps {
    /** The ids of the form fields and the change button, unique per drawer. */
    ids: CardFormIds
    /** The country choices. */
    countryOptions: SelectOptionItem[]
    /** A new card is being typed. */
    editing: boolean
    /** Last four digits of the card on file. */
    cardOnFile: string
    /** The card was declined. */
    declined: boolean
    /** The upgrade request is in flight. */
    submitting: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ChangePlanDrawerCopy>
  }

  const props = withDefaults(defineProps<UpgradePaymentCardProps>(), {
    labels: () => ({})
  })

  const cardForm = defineModel<ChangePlanDrawerCard>('form', { required: true })
  const cardErrors = defineModel<Record<CardField, string>>('errors', { required: true })

  const emit = defineEmits<{
    start: []
    cancel: []
    update: []
  }>()

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))

  const fieldState = (field: CardField) => ({
    required: true,
    invalid: !!cardErrors.value[field]
  })
</script>

<template>
  <Card
    :title="copy.paymentMethod"
    :padded="false"
  >
    <template #default>
      <div class="flex flex-col gap-(--spacing-lg) px-(--spacing-lg) py-(--spacing-lg)">
        <div
          v-if="!editing"
          class="flex min-h-14 flex-wrap items-center gap-(--spacing-md) rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface) px-(--spacing-sm) py-(--spacing-xs)"
        >
          <PaymentBrand brand="visa" />
          <p class="min-w-0 flex-1 text-label-md text-(--text-default)">
            {{ copy.endingIn(cardOnFile) }}
          </p>
          <Button
            :id="ids.change"
            :label="copy.change"
            variant="outline"
            size="small"
            :disabled="submitting"
            @click="emit('start')"
          />
        </div>
        <template v-else>
          <Alert
            v-if="declined"
            severity="danger"
            size="small"
            :label="copy.declinedAlert"
          />
          <fieldset
            class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 p-0"
            :disabled="submitting"
          >
            <legend class="sr-only">{{ copy.paymentMethod }}</legend>
            <Field v-bind="fieldState('holder')">
              <Field.Label :for="ids.holder">{{ copy.holder }}</Field.Label>
              <Input
                :id="ids.holder"
                v-model="cardForm.holder"
                name="cardholderName"
                size="large"
                :placeholder="copy.holderPlaceholder"
                autocomplete="cc-name"
                @update:model-value="cardErrors.holder = ''"
              />
              <Field.Description v-if="cardErrors.holder">{{
                cardErrors.holder
              }}</Field.Description>
            </Field>
            <Field>
              <Field.Label :for="ids.country">{{ copy.cardCountry }}</Field.Label>
              <Select
                :options="countryOptions"
                v-model="cardForm.country"
                :placeholder="copy.selectPlaceholder"
                size="large"
              >
                <Select.Trigger :id="ids.country" />
                <Select.Content />
              </Select>
            </Field>
            <Field v-bind="fieldState('number')">
              <Field.Label :for="ids.number">{{ copy.number }}</Field.Label>
              <Input
                :id="ids.number"
                v-model="cardForm.number"
                name="cardNumber"
                size="large"
                placeholder="1234 5678 9012 3456"
                autocomplete="cc-number"
                inputmode="numeric"
                @update:model-value="cardErrors.number = ''"
              />
              <Field.Description v-if="cardErrors.number">{{
                cardErrors.number
              }}</Field.Description>
            </Field>
            <div class="grid grid-cols-1 gap-(--spacing-lg) @md:grid-cols-2">
              <Field v-bind="fieldState('expiry')">
                <Field.Label :for="ids.expiry">{{ copy.expiry }}</Field.Label>
                <Input
                  :id="ids.expiry"
                  v-model="cardForm.expiry"
                  name="cardExpiry"
                  size="large"
                  :placeholder="copy.expiryPlaceholder"
                  autocomplete="cc-exp"
                  inputmode="numeric"
                  @update:model-value="cardErrors.expiry = ''"
                />
                <Field.Description>{{ cardErrors.expiry || copy.expiryHint }}</Field.Description>
              </Field>
              <Field v-bind="fieldState('code')">
                <Field.Label :for="ids.code">{{ copy.code }}</Field.Label>
                <Input
                  :id="ids.code"
                  v-model="cardForm.code"
                  name="cardSecurityCode"
                  size="large"
                  placeholder="123"
                  autocomplete="cc-csc"
                  inputmode="numeric"
                  @update:model-value="cardErrors.code = ''"
                />
                <Field.Description>{{ cardErrors.code || copy.codeHint }}</Field.Description>
              </Field>
            </div>
            <Alert
              severity="info"
              size="small"
              :label="copy.pciNotice"
            />
          </fieldset>
          <div class="flex flex-col gap-(--spacing-sm) @md:flex-row @md:justify-end">
            <div class="w-full @md:w-fit">
              <Button
                class="w-full"
                type="button"
                :label="copy.cancel"
                variant="outline"
                size="medium"
                :disabled="submitting"
                @click="emit('cancel')"
              />
            </div>
            <div class="w-full @md:w-fit">
              <Button
                class="w-full"
                type="button"
                :label="copy.update"
                variant="primary"
                size="medium"
                :disabled="submitting"
                @click="emit('update')"
              />
            </div>
          </div>
        </template>
      </div>
    </template>
  </Card>
</template>
