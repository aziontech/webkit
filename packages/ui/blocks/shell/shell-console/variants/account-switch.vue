<script setup lang="ts">
  import { ref } from 'vue'

  import AccountSwitchPage, { type AccountSwitchProps } from '../parts/account-switch-page.vue'
  import { sampleActiveAccountKey, sampleShellConsole, sampleSwitchAccounts } from '../sample'

  const props = withDefaults(defineProps<AccountSwitchProps>(), {
    accounts: () => sampleSwitchAccounts,
    shell: () => sampleShellConsole,
    loading: false,
    error: ''
  })

  const emit = defineEmits<{
    'sign-out': [event: MouseEvent | KeyboardEvent]
    retry: [event: MouseEvent]
  }>()

  const switchOpen = defineModel<boolean>('open', { default: false })
  const activeKey = ref(sampleActiveAccountKey)
</script>

<template>
  <AccountSwitchPage
    data-block="shell/shell-console"
    v-bind="props"
    v-model:open="switchOpen"
    v-model:active-key="activeKey"
    @choose="(_event, account) => (activeKey = account.id)"
    @retry="(event) => emit('retry', event)"
    @sign-out="(event) => emit('sign-out', event)"
  />
</template>
