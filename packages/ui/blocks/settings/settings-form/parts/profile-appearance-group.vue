<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import ThemePicker from '@aziontech/ui/theme-picker'
  import { useColorMode } from '@aziontech/ui/use-color-mode'
  import { computed, ref } from 'vue'

  import { FORM_COPY, type FormCopy } from '../form-copy'
  import { profileFonts as fonts } from '../sample'

  const props = withDefaults(
    defineProps<{
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<FormCopy>
    }>(),
    { labels: () => ({}) }
  )

  const copy = computed<FormCopy>(() => ({ ...FORM_COPY, ...props.labels }))

  const font = ref('rubik')
  const { mode: theme } = useColorMode()
</script>

<template>
  <SettingsGroup
    :label="copy.appearance"
    :hint="copy.appearanceHint"
    anchor="appearance"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.fontFamily"
            :description="copy.fontFamilyDescription"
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
                :aria-label="copy.fontFamily"
              />
              <Select.Content />
            </Select>
          </SettingsRow>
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
      </template>
    </Card>
  </SettingsGroup>
</template>
