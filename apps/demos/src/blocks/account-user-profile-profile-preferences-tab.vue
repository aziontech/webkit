<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import ThemePicker, { type ThemePickerValue } from '@aziontech/ui/theme-picker'
  import { computed } from 'vue'

  import { USER_PROFILE_COPY, type UserProfileCopy } from './account-user-profile.user-profile-copy'
  import type { UserProfilePreferences } from './account-user-profile.user-profile-model'

  export interface ProfilePreferencesTabProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<UserProfileCopy>
  }

  const props = withDefaults(defineProps<ProfilePreferencesTabProps>(), { labels: () => ({}) })

  const form = defineModel<UserProfilePreferences>('form', { required: true })
  const theme = defineModel<ThemePickerValue>('theme', { required: true })

  const copy = computed<UserProfileCopy>(() => ({ ...USER_PROFILE_COPY, ...props.labels }))
</script>

<template>
  <div class="flex flex-col">
    <SettingsGroup
      :label="copy.appearance"
      :hint="copy.appearanceHint"
      anchor="appearance"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            :title="copy.theme"
            :description="copy.themeDescription"
            stackable
          >
            <ThemePicker
              v-model="theme"
              class="w-full"
              name="theme"
              :aria-label="copy.theme"
            />
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.motionKeyboard"
      :hint="copy.motionKeyboardHint"
      anchor="motion-and-keyboard"
    >
      <Card :padded="false">
        <Item.List>
          <SettingsRow
            :title="copy.reduceMotion"
            :description="copy.reduceMotionDescription"
            variant="compact"
          >
            <Switch
              v-model="form.reduceMotion"
              :aria-label="copy.reduceMotion"
            />
          </SettingsRow>
          <SettingsRow
            :title="copy.keyboardShortcuts"
            :description="copy.keyboardShortcutsDescription"
            variant="compact"
          >
            <Switch
              v-model="form.keyboardShortcuts"
              :aria-label="copy.keyboardShortcuts"
            />
          </SettingsRow>
        </Item.List>
      </Card>
    </SettingsGroup>
  </div>
</template>
