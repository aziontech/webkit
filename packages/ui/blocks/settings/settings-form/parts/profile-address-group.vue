<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { type CountryOption, countryOptions } from '../countries'
  import { type ProfileAccountForm, profilePlaces } from '../sample'

  const props = defineProps<{
    saving: boolean
    /** The Country choices; left out, every ISO 3166 country named in the page locale. */
    countries?: CountryOption[]
  }>()
  const form = defineModel<ProfileAccountForm>('form', { required: true })

  const { locale } = useLocale()
  const places = computed(() => [
    {
      key: 'country' as const,
      label: 'Country',
      options: props.countries ?? countryOptions(locale.value)
    },
    ...profilePlaces
  ])
</script>

<template>
  <SettingsGroup
    label="Address information"
    hint="Where the account owner is registered, for invoices and tax purposes."
    anchor="address-information"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow title="Postal code">
            <Input
              v-model="form.postalCode"
              size="large"
              class="w-full"
              autocomplete="postal-code"
              aria-label="Postal code"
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
          <SettingsRow title="Address">
            <Input
              v-model="form.address"
              size="large"
              class="w-full"
              autocomplete="address-line1"
              aria-label="Address"
              :disabled="saving"
            />
          </SettingsRow>
          <SettingsRow
            title="Address line 2"
            description="Optional. Apartment, suite or floor."
          >
            <Input
              v-model="form.apartment"
              size="large"
              class="w-full"
              autocomplete="address-line2"
              aria-label="Address line 2"
              placeholder="1st floor"
              :disabled="saving"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
