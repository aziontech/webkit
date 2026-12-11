<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'

  const active = defineModel<boolean>({ required: true })
</script>

<template>
  <SettingsGroup
    label="Status"
    hint="Inactive teams keep their permissions but grant nothing to their members."
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="Active"
            description="Members get the team's permissions while it is active."
            variant="compact"
          >
            <Switch
              v-model="active"
              aria-label="Active"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
