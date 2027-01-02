<script setup lang="ts">
  import { onScopeDispose, type Ref, ref } from 'vue'

  import AccountUsers, { type UsersUser } from '../account-users.vue'
  import { useSampleUsers } from '../sample-requests'

  const { page, on } = useSampleUsers()
  const deleting = ref(false)
  const deactivating = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const answer = (busy: Ref<boolean>, done: () => void) => {
    busy.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      done()
      busy.value = false
    }, 700)
  }

  const remove = (event: Event, user: UsersUser) => answer(deleting, () => on.remove(event, user))
  const deactivate = (event: Event, user: UsersUser) =>
    answer(deactivating, () => on.deactivate(event, user))

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <AccountUsers
    v-bind="page"
    :deleting="deleting"
    :deactivating="deactivating"
    v-on="{ ...on, remove, deactivate }"
  />
</template>
