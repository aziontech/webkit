<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import StateErrorPage from '../blocks/state-error-page.vue'
  import { useInAppLinks } from '../lib/in-app-links'

  const route = useRoute()
  useInAppLinks()

  const inConsole = computed(() => route.path.startsWith('/console'))
  const homeHref = computed(() => (inConsole.value ? '/console' : '/'))
</script>

<template>
  <component
    :is="inConsole ? 'div' : 'main'"
    class="flex min-h-full flex-1 flex-col"
  >
    <StateErrorPage
      :code="404"
      error-code="NOT_FOUND"
      :labels="{ heading: () => 'Page not found' }"
      title="Nothing lives at this address"
      :description="`No page answers ${route.fullPath}. Check the address, or go back to the ${inConsole ? 'console overview' : 'home page'}.`"
      :home-href="homeHref"
    >
      <template #actions>
        <Button
          :label="inConsole ? 'Back to the overview' : 'Back to the home page'"
          variant="primary"
          size="medium"
          icon="az az-arrow-left"
          :href="homeHref"
        />
      </template>
    </StateErrorPage>
  </component>
</template>
