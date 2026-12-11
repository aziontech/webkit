<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import SettingsGroup from '@aziontech/ui/settings-group'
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
    <Card>
      <template #default>
        <Field orientation="horizontal">
          <Field.Label>
            <span class="text-label-md">{{ copy.active }}</span>
          </Field.Label>
          <Switch v-model="active" />
        </Field>
      </template>
    </Card>
  </SettingsGroup>
</template>
