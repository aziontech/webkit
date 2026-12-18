<script setup>
  import janeDoeAvatar from '@aziontech/ui/assets/placeholder-avatar-1.jpg'
  import johnSmithAvatar from '@aziontech/ui/assets/placeholder-avatar-2.jpg'
  import alexMorganAvatar from '@aziontech/ui/assets/placeholder-avatar-3.jpg'
  import samLeeAvatar from '@aziontech/ui/assets/placeholder-avatar-4.jpg'
  import priyaPatelAvatar from '@aziontech/ui/assets/placeholder-avatar-5.jpg'
  import chenWeiAvatar from '@aziontech/ui/assets/placeholder-avatar-6.jpg'
  import mariaGarciaAvatar from '@aziontech/ui/assets/placeholder-avatar-7.jpg'
  import omarHaddadAvatar from '@aziontech/ui/assets/placeholder-avatar-8.jpg'
  import Avatar from '@aziontech/ui/avatar'
  import Field from '@aziontech/ui/field'
  import MultiSelect from '@aziontech/ui/multi-select'
  import { ref } from 'vue'

  const people = [
    { value: 'jane', label: 'Jane Doe', avatar: janeDoeAvatar },
    { value: 'john', label: 'John Smith', avatar: johnSmithAvatar },
    { value: 'alex', label: 'Alex Morgan', avatar: alexMorganAvatar },
    { value: 'sam', label: 'Sam Lee', avatar: samLeeAvatar },
    { value: 'priya', label: 'Priya Patel', avatar: priyaPatelAvatar },
    { value: 'maria', label: 'Maria Garcia', avatar: mariaGarciaAvatar },
    { value: 'chen', label: 'Chen Wei', avatar: chenWeiAvatar },
    { value: 'omar', label: 'Omar Haddad', avatar: omarHaddadAvatar }
  ]
  const avatarOf = (value) => people.find((person) => person.value === value)?.avatar ?? ''
  const reviewers = ref(['jane', 'alex', 'priya', 'chen', 'omar'])
</script>

<template>
  <Field class="w-full max-w-(--container-sm)">
    <Field.Label>Reviewers</Field.Label>
    <MultiSelect
      v-model="reviewers"
      variant="chips"
      :chip-limit="people.length"
      searchable
      placeholder="Add reviewers"
    >
      <MultiSelect.Trigger>
        <template #chip="{ value, label }">
          <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
            <Avatar
              :src="avatarOf(value)"
              variant="circle"
              size="small"
              aria-hidden="true"
            />
            <span class="truncate">{{ label }}</span>
          </span>
        </template>
      </MultiSelect.Trigger>
      <MultiSelect.Content>
        <MultiSelect.Item
          v-for="person in people"
          :key="person.value"
          :value="person.value"
        >
          <span class="flex min-w-0 items-center gap-(--spacing-xs)">
            <Avatar
              :src="person.avatar"
              variant="circle"
              size="small"
              aria-hidden="true"
            />
            <span class="truncate">{{ person.label }}</span>
          </span>
        </MultiSelect.Item>
      </MultiSelect.Content>
    </MultiSelect>
    <Field.Description>Each reviewer gets a request when the change is ready.</Field.Description>
  </Field>
</template>
