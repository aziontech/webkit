<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Textarea from '@aziontech/ui/textarea'
  import { computed } from 'vue'

  import { FORM_COPY, type FormCopy } from '../form-copy'
  import type { ProfileAccountErrors, ProfileAccountForm } from '../sample'

  const props = withDefaults(
    defineProps<{
      saving: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FormCopy>
    }>(),
    { labels: () => ({}) }
  )
  const form = defineModel<ProfileAccountForm>('form', { required: true })
  const errors = defineModel<ProfileAccountErrors>('errors', { required: true })

  const copy = computed<FormCopy>(() => ({ ...FORM_COPY, ...props.labels }))
</script>

<template>
  <SettingsGroup
    :label="copy.companyInformation"
    :hint="copy.companyInformationHint"
    anchor="company-information"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.companyName"
            :description="copy.companyNameDescription"
          >
            <Input
              v-model="form.companyName"
              size="large"
              class="w-full"
              :aria-label="copy.companyName"
              autocomplete="organization"
              :disabled="saving"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.taxId"
            :description="copy.taxIdDescription"
          >
            <Input
              v-model="form.taxId"
              size="large"
              class="w-full"
              :aria-label="copy.taxId"
              :disabled="saving"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.billingEmails"
            required
            :description="copy.billingEmailsDescription"
            variant="stacked"
          >
            <div class="flex w-full flex-col gap-(--spacing-xs)">
              <Textarea
                id="profile-billingEmails"
                v-model="form.billingEmails"
                class="w-full"
                :rows="3"
                :aria-label="copy.billingEmails"
                required
                :invalid="!!errors.billingEmails"
                :aria-describedby="errors.billingEmails ? 'profile-billingEmails-error' : undefined"
                :disabled="saving"
                @update:model-value="errors.billingEmails = ''"
              />
              <FieldError
                v-if="errors.billingEmails"
                id="profile-billingEmails-error"
                >{{ errors.billingEmails }}</FieldError
              >
            </div>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
