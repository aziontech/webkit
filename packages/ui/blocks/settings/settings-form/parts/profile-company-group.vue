<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Textarea from '@aziontech/ui/textarea'

  import type { ProfileAccountErrors, ProfileAccountForm } from '../sample'

  defineProps<{ saving: boolean }>()
  const form = defineModel<ProfileAccountForm>('form', { required: true })
  const errors = defineModel<ProfileAccountErrors>('errors', { required: true })
</script>

<template>
  <SettingsGroup
    label="Company information"
    hint="The company that owns the account, as it appears on every invoice."
    anchor="company-information"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="Company name"
            description="The legal entity that owns this account."
          >
            <Input
              v-model="form.companyName"
              size="large"
              class="w-full"
              aria-label="Company name"
              autocomplete="organization"
              :disabled="saving"
            />
          </SettingsRow>
          <SettingsRow
            title="Tax ID"
            description="The tax ID of the person or company that owns this account."
          >
            <Input
              v-model="form.taxId"
              size="large"
              class="w-full"
              aria-label="Tax ID"
              :disabled="saving"
            />
          </SettingsRow>
          <SettingsRow
            title="Billing emails"
            required
            description="Invoices go to every address listed here. Separate addresses with a semicolon."
            variant="stacked"
          >
            <div class="flex w-full flex-col gap-(--spacing-xs)">
              <Field :invalid="!!errors.billingEmails">
                <Textarea
                  id="profile-billingEmails"
                  v-model="form.billingEmails"
                  class="w-full"
                  :rows="3"
                  aria-label="Billing emails"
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
