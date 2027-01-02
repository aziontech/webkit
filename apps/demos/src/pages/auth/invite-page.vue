<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import AcceptInvite from '../../blocks/auth-sign-in-accept-invite.vue'
  import { answerLater, AUTH_PATHS, findInvitation, SIGNED_IN_PATH } from '../../lib/auth'
  import { useInAppLinks } from '../../lib/in-app-links'

  const route = useRoute()
  const router = useRouter()
  useInAppLinks()

  const invitation = computed(() => findInvitation(String(route.params.token ?? '')))
  const accepting = ref(false)

  const accept = async () => {
    accepting.value = true
    await answerLater(true)
    accepting.value = false
    router.push(SIGNED_IN_PATH)
  }
</script>

<template>
  <AcceptInvite
    v-if="invitation"
    class="max-h-(--demo-viewport-height)"
    :invitation="invitation"
    :loading="accepting"
    home-href="/"
    docs-href="/docs"
    :sign-in-href="AUTH_PATHS.signIn"
    @accept="accept"
  />
</template>
