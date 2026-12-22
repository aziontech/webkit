<script setup lang="ts">
  import Field from '@aziontech/ui/field'
  import Select from '@aziontech/ui/select'

  import { roleHintOf, roleLabel, USERS_ROLES } from './account-users.account-users-format'
  import type { UsersCopy } from './account-users.users-copy'
  import type { UsersRole } from './account-users.vue'

  defineProps<{
    /** Id that ties the label to the select. */
    id: string
    /** Marks the field as required. */
    required?: boolean
    /** The page copy. */
    copy: UsersCopy
  }>()

  const role = defineModel<UsersRole>({ required: true })
</script>

<template>
  <Field :required="required">
    <Field.Label :for="id">{{ copy.role }}</Field.Label>
    <Select
      v-model="role"
      size="large"
      class="w-full"
    >
      <Select.Trigger :id="id" />
      <Select.Content>
        <Select.Item
          v-for="option in USERS_ROLES"
          :key="option.value"
          :value="option.value"
        >
          {{ roleLabel(copy, option.value) }}
        </Select.Item>
      </Select.Content>
    </Select>
    <Field.Description>{{ roleHintOf(copy, role) }}</Field.Description>
  </Field>
</template>
