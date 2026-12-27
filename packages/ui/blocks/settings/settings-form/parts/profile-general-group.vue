<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'

  import { useFormCopy } from '../composables/use-form-copy'
  import type { ProfileAccountErrors, ProfileAccountForm } from '../lib/profile-account'
  import type { ProfileGroupProps } from '../lib/profile-group'

  const props = withDefaults(defineProps<ProfileGroupProps>(), { labels: () => ({}) })
  const form = defineModel<ProfileAccountForm>('form', { required: true })
  const errors = defineModel<ProfileAccountErrors>('errors', { required: true })

  const copy = useFormCopy(() => props.labels)
</script>

<template>
  <SettingsGroup
    :label="copy.general"
    :hint="copy.accountGeneralHint"
    anchor="general"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.accountName"
            required
            :description="copy.accountNameDescription"
          >
            <div class="flex w-full flex-col gap-(--spacing-xs)">
              <Field :invalid="!!errors.accountName">
                <Input
                  id="profile-accountName"
                  v-model="form.accountName"
                  size="large"
                  class="w-full"
                  :aria-label="copy.accountName"
                  required
                  :disabled="saving"
                  @update:model-value="errors.accountName = ''"
                />
                <Field.Error v-if="errors.accountName">{{ errors.accountName }}</Field.Error>
              </Field>
            </div>
          </SettingsRow>
          <SettingsRow
            v-if="form.clientId"
            :title="copy.clientId"
            :description="copy.clientIdDescription"
          >
            <div
              class="flex w-full min-w-0 items-center gap-(--spacing-2xs)"
              data-testid="profile-general-group__client-id"
            >
              <span
                dir="ltr"
                class="min-w-0 truncate text-body-code-sm text-(--text-default)"
                >{{ form.clientId }}</span
              >
              <CopyButton
                :value="form.clientId"
                :aria-label="copy.copyClientId"
                size="medium"
                variant="ghost"
                class="shrink-0"
              />
            </div>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
