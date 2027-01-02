<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import { TEAM_PERMISSIONS_COPY, type TeamPermissionsCopy } from './account-team-permissions.team-permissions-copy'

  const props = withDefaults(
    defineProps<{
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<TeamPermissionsCopy>
    }>(),
    { labels: () => ({}) }
  )

  const active = defineModel<boolean>({ required: true })

  const copy = computed<TeamPermissionsCopy>(() => ({ ...TEAM_PERMISSIONS_COPY, ...props.labels }))
</script>

<template>
  <SettingsGroup
    :label="copy.statusGroup"
    :hint="copy.statusHint"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.active"
            :description="copy.activeHint"
            variant="compact"
          >
            <Switch
              v-model="active"
              :aria-label="copy.active"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
