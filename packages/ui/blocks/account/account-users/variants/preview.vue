<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import AccountUsers, { type UsersUser } from '../account-users.vue'
  import { useSampleUsers } from '../sample-requests'

  const { page, on } = useSampleUsers()
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const remove = (event: Event, removed: UsersUser) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      on.remove(event, removed)
      deleting.value = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <AccountUsers
    v-bind="page"
    :deleting="deleting"
    v-on="{ ...on, remove: remove }"
  />
</template>
