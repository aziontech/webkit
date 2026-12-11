<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import ThemePicker from '@aziontech/ui/theme-picker'
  import { useColorMode } from '@aziontech/ui/use-color-mode'
  import { ref } from 'vue'

  import { profileFonts as fonts } from '../sample'

  const font = ref('rubik')
  const { mode: theme } = useColorMode()
</script>

<template>
  <SettingsGroup
    label="Appearance"
    hint="Preferences for this browser, applied the moment you change them and not part of Save."
    anchor="appearance"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="Font family"
            description="The primary sans typeface across the console."
          >
            <Select
              :options="fonts"
              v-model="font"
              size="large"
              :display-value="
                (value) => fonts.find((option) => option.value === value)?.label ?? ''
              "
            >
              <Select.Trigger
                class="w-full"
                aria-label="Font family"
              />
              <Select.Content />
            </Select>
          </SettingsRow>
          <SettingsRow
            title="Theme"
            description="Follow your system, or keep the console light or dark."
            stackable
          >
            <ThemePicker
              v-model="theme"
              class="w-full"
              name="theme"
              aria-label="Theme"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
