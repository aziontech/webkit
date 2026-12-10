<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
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
              <Input
                id="profile-accountName"
                v-model="form.accountName"
                size="large"
                class="w-full"
                :aria-label="copy.accountName"
                required
                :invalid="!!errors.accountName"
                :aria-describedby="errors.accountName ? 'profile-accountName-error' : undefined"
                :disabled="saving"
                @update:model-value="errors.accountName = ''"
              />
              <FieldError
                v-if="errors.accountName"
                id="profile-accountName-error"
                >{{ errors.accountName }}</FieldError
              >
            </div>
          </SettingsRow>
          <SettingsRow
            :title="copy.clientId"
            :description="copy.clientIdDescription"
          >
            <div
              class="flex w-full min-w-0 items-center gap-(--spacing-2xs)"
              data-testid="profile-general-group__client-id"
            >
              <span
                dir="ltr"
                class="min-w-0 truncate text-label-code-md text-(--text-default)"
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
