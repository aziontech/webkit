<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { useFormCopy } from '../composables/use-form-copy'
  import { type CountryOption, countryOptions } from '../countries'
  import type { ProfileAccountForm } from '../lib/profile-account'
  import type { ProfileGroupProps } from '../lib/profile-group'

  export interface ProfileAddressGroupProps extends ProfileGroupProps {
    /** The Country choices; left out, every ISO 3166 country named in the page locale. */
    countries?: CountryOption[]
  }

  const props = withDefaults(defineProps<ProfileAddressGroupProps>(), {
    labels: () => ({}),
    countries: undefined
  })
  const form = defineModel<ProfileAccountForm>('form', { required: true })

  const copy = useFormCopy(() => props.labels)
  const { locale } = useLocale()
  const countryList = computed(() => props.countries ?? countryOptions(locale.value))
  const places = computed(() => [
    { key: 'state' as const, label: copy.value.state, autocomplete: 'address-level1' },
    { key: 'city' as const, label: copy.value.city, autocomplete: 'address-level2' }
  ])

  const onCountryChange = () => {
    form.value.state = ''
    form.value.city = ''
  }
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
          <SettingsRow :title="copy.country">
            <Select
              :options="countryList"
              v-model="form.country"
              size="large"
              :disabled="saving"
              :display-value="
                (value) => countryList.find((option) => option.value === value)?.label ?? ''
              "
              @update:model-value="onCountryChange"
            >
              <Select.Trigger
                class="w-full"
                :aria-label="copy.country"
              />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            v-for="place in places"
            :key="place.key"
            :title="place.label"
          >
            <Input
              v-model="form[place.key]"
              size="large"
              class="w-full"
              :autocomplete="place.autocomplete"
              :aria-label="place.label"
              :disabled="saving"
            />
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
