<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import ThemePicker, { type ThemePickerValue } from '@aziontech/ui/theme-picker'

  import type { UserProfilePreferences } from './account-user-profile.user-profile-model'

  const form = defineModel<UserProfilePreferences>('form', { required: true })
  const theme = defineModel<ThemePickerValue>('theme', { required: true })
</script>

<template>
  <div class="flex flex-col">
    <SettingsGroup
      label="Appearance"
      hint="Applies the moment you pick it, on this browser."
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
        </Item.List>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      label="Motion and keyboard"
      hint="How the console moves and responds to the keyboard. Saves with the profile."
      anchor="motion-and-keyboard"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            title="Reduce motion"
            description="Cut animations and transitions to an instant. On by default when your system asks for less motion."
            variant="compact"
          >
            <Switch
              v-model="form.reduceMotion"
              aria-label="Reduce motion"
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
  </div>
</template>
