<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import ThemePicker, { type ThemePickerValue } from '@aziontech/ui/theme-picker'

  const theme = defineModel<ThemePickerValue>('theme', { required: true })
  const keyboardShortcuts = defineModel<boolean>('keyboardShortcuts', { required: true })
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
          <SettingsRow
            title="Keyboard shortcuts"
            description="Turn on the console's keyboard shortcuts and show their keys on buttons."
            variant="compact"
          >
            <Switch
              v-model="keyboardShortcuts"
              aria-label="Keyboard shortcuts"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
