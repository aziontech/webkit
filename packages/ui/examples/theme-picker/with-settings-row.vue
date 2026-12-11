<script setup>
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsRow from '@aziontech/ui/settings-row'
  import ThemePicker from '@aziontech/ui/theme-picker'
  import { ref } from 'vue'

  const theme = ref('system')
</script>

<template>
  <Card
    :padded="false"
    class="w-full max-w-(--container-2xl)"
  >
    <Item.List>
      <SettingsRow
        title="Theme"
        description="Follow your system, or keep the console light or dark. Applies to this browser."
        variant="stacked"
      >
        <ThemePicker
          v-model="theme"
          aria-label="Theme"
        />
      </SettingsRow>
    </Item.List>
  </Card>
</template>
