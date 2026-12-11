<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Textarea from '@aziontech/ui/textarea'

  import type { ProfileGroupProps } from './settings-form.profile-group'
  import type { ProfileAccountErrors, ProfileAccountForm } from './settings-form.sample'
  import { useFormCopy } from './settings-form.use-form-copy'

  const props = withDefaults(defineProps<ProfileGroupProps>(), { labels: () => ({}) })
  const form = defineModel<ProfileAccountForm>('form', { required: true })
  const errors = defineModel<ProfileAccountErrors>('errors', { required: true })

  const copy = useFormCopy(() => props.labels)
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
              <Field :invalid="!!errors.billingEmails">
                <Textarea
                  id="profile-billingEmails"
                  v-model="form.billingEmails"
                  class="w-full"
                  :rows="3"
                  :aria-label="copy.billingEmails"
                  required
                  :disabled="saving"
                  @update:model-value="errors.billingEmails = ''"
                />
                <Field.Error v-if="errors.billingEmails">{{ errors.billingEmails }}</Field.Error>
              </Field>
            </div>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
