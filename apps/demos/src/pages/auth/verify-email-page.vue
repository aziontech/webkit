<script setup lang="ts">
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import CheckInbox from '../../blocks/auth-sign-in-check-inbox.vue'
  import { AUTH_PATHS } from '../../lib/auth'
  import { useInAppLinks } from '../../lib/in-app-links'

  const route = useRoute()
  useInAppLinks()

  const email = computed(() => String(route.query.email ?? ''))
</script>

<template>
  <CheckInbox
    :email="email"
    home-href="/"
    docs-href="/docs"
    :sign-in-href="AUTH_PATHS.signIn"
  />
</template>
