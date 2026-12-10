<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { computed } from 'vue'

  import { FORM_COPY, type FormCopy } from '../form-copy'
  import { type ProfileAccountForm, profilePlaces as places } from '../sample'

  const props = withDefaults(
    defineProps<{
      saving: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FormCopy>
    }>(),
    { labels: () => ({}) }
  )
  const form = defineModel<ProfileAccountForm>('form', { required: true })

  const copy = computed<FormCopy>(() => ({ ...FORM_COPY, ...props.labels }))
</script>

<template>
  <SettingsGroup
    :label="copy.addressInformation"
    :hint="copy.addressInformationHint"
    anchor="address-information"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow :title="copy.postalCode">
            <Input
              v-model="form.postalCode"
              size="large"
              class="w-full"
              autocomplete="postal-code"
              :aria-label="copy.postalCode"
              :disabled="saving"
            />
          </SettingsRow>
          <SettingsRow
            v-for="place in places"
            :key="place.key"
            :title="place.label"
          >
            <Select
              :options="place.options"
              v-model="form[place.key]"
              size="large"
              :display-value="
                (value) => place.options.find((option) => option.value === value)?.label ?? ''
              "
            >
              <Select.Trigger
                class="w-full"
                :aria-label="place.label"
              />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow :title="copy.address">
            <Input
              v-model="form.address"
              size="large"
              class="w-full"
              autocomplete="address-line1"
              :aria-label="copy.address"
              :disabled="saving"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.addressLine2"
            :description="copy.addressLine2Description"
          >
            <Input
              v-model="form.apartment"
              size="large"
              class="w-full"
              autocomplete="address-line2"
              :aria-label="copy.addressLine2"
              :placeholder="copy.addressLine2Placeholder"
              :disabled="saving"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
