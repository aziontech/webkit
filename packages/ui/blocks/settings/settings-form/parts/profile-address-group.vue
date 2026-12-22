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
  import type { ProfileGroupProps } from '../lib/profile-group'
  import { type ProfileAccountForm, profilePlaces } from '../sample'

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
  const places = computed(() => [
    {
      key: 'country' as const,
      label: copy.value.country,
      options: props.countries ?? countryOptions(locale.value)
    },
    ...profilePlaces.map((place) => ({ ...place, label: copy.value[place.key] }))
  ])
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
              :disabled="saving"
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
