<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useRoute } from 'vue-router'

  import CheckInbox from '../../blocks/auth-sign-in-check-inbox.vue'
  import { answerLater, AUTH_PATHS } from '../../lib/auth'
  import { useInAppLinks } from '../../lib/in-app-links'

  const route = useRoute()
  useInAppLinks()

  const email = computed(() => String(route.query.email ?? ''))
  const resending = ref(false)

  const resend = async () => {
    resending.value = true
    await answerLater(true)
    resending.value = false
  }
</script>

<template>
  <CheckInbox
    class="max-h-(--demo-viewport-height)"
    :email="email"
    :loading="resending"
    home-href="/"
    docs-href="/docs"
    :sign-in-href="AUTH_PATHS.signIn"
    @resend="resend"
  />
</template>
