<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { GenerativeAction, GenerativeTree } from '@aziontech/ui/utils/generative'
  import { ref } from 'vue'

  const tree: GenerativeTree = [
    {
      component: 'Button',
      key: 'purge',
      props: { label: 'Purge cache', variant: 'outline' },
      action: { name: 'purge_cache', args: { domain: 'shop.example.com' } }
    },
    {
      component: 'Button',
      key: 'billing',
      props: { label: 'Open billing', variant: 'ghost' },
      action: { name: 'open_billing' }
    }
  ]

  const allowedActions = ['purge_cache']
  const ran = ref('')
  const ignored = ref('')

  const onAction = (_event: MouseEvent | KeyboardEvent, action: GenerativeAction) => {
    if (!allowedActions.includes(action.name)) {
      ignored.value = action.name
      return
    }
    ran.value = `${action.name} ${JSON.stringify(action.args ?? {})}`
  }
</script>

<template>
  <div class="flex flex-col gap-(--spacing-sm)">
    <GenerativeView
      :tree="tree"
      aria-label="Next steps for shop.example.com"
      @action="onAction"
    />
    <p
      v-if="ran"
      class="text-body-sm text-(--text-default)"
    >
      Ran: <code>{{ ran }}</code>
    </p>
    <p
      v-if="ignored"
      class="text-body-sm text-(--text-muted)"
    >
      Ignored, not on the allow-list: <code>{{ ignored }}</code>
    </p>
  </div>
</template>
