<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import ThemePicker, { type ThemePickerValue } from '@aziontech/ui/theme-picker'

  import type { UserProfilePreferences } from '../user-profile-model'

  const form = defineModel<UserProfilePreferences>('form', { required: true })
  const theme = defineModel<ThemePickerValue>('theme', { required: true })
</script>

<template>
  <SettingsGroup
    label="Appearance and keyboard"
    hint="The theme applies the moment you pick it; the keyboard shortcuts switch saves with the profile."
    anchor="appearance"
  >
    <Card :padded="false">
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
          description="Turn on console shortcuts and show their keys on buttons and menus. Off, the keys are hidden everywhere."
          variant="compact"
        >
          <Switch
            v-model="form.keyboardShortcuts"
            aria-label="Keyboard shortcuts"
          />
        </SettingsRow>
      </Item.List>
    </Card>
  </SettingsGroup>
</template>
