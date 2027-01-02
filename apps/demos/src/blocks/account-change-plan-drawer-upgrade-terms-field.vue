<script setup lang="ts">
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import Link from '@aziontech/ui/link'
  import { computed } from 'vue'

  import type { CardFormIds } from './account-change-plan-drawer.change-plan-card'
  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from './account-change-plan-drawer.change-plan-drawer-copy'

  export interface UpgradeTermsFieldProps {
    /** The ids of the drawer's fields; the checkbox takes `terms`. */
    ids: CardFormIds
    /** The upgrade request is in flight. */
    submitting: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ChangePlanDrawerCopy>
  }

  const props = withDefaults(defineProps<UpgradeTermsFieldProps>(), {
    labels: () => ({})
  })

  const termsAccepted = defineModel<boolean>('accepted', { required: true })
  const termsError = defineModel<string>('error', { required: true })

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))
</script>

<template>
  <Field
    orientation="horizontal"
    :invalid="!!termsError"
  >
    <Checkbox
      v-model="termsAccepted"
      :id="ids.terms"
      name="terms"
      :disabled="submitting"
      @update:model-value="termsError = ''"
    />
    <Field.Content>
      <Field.Label :for="ids.terms">
        <span>
          {{ copy.termsAccept }}
          <Link
            href="https://example.com/terms"
            target="_blank"
            inline
            >{{ copy.termsOfService }}</Link
          >
          {{ copy.termsAnd }}
          <Link
            href="https://example.com/privacy"
            target="_blank"
            inline
            >{{ copy.privacyPolicy }}</Link
          >
        </span>
      </Field.Label>
      <Field.Description v-if="termsError">{{ termsError }}</Field.Description>
    </Field.Content>
  </Field>
</template>
