<script setup>
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsRow from '@aziontech/ui/settings-row'
  import ThemePicker from '@aziontech/ui/theme-picker'
  import { ref } from 'vue'

  const theme = ref('dark')
</script>

<template>
  <Card
    :padded="false"
    class="w-full max-w-(--container-2xl)"
  >
    <Item.List>
      <SettingsRow
        title="Theme"
        description="Your organization sets the theme for every member."
        variant="stacked"
      >
        <ThemePicker
          v-model="theme"
          aria-label="Theme"
          disabled
        />
      </SettingsRow>
    </Item.List>
  </Card>
</template>
